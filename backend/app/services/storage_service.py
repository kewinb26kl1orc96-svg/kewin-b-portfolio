import io
from pathlib import Path
import re
from typing import Tuple
import uuid
from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.portfolio import MediaAsset

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_PDF_EXTENSIONS = {".pdf"}
ALLOWED_PDF_MIMES = {"application/pdf"}


def _sanitize_filename(filename: str) -> str:
    stem = Path(filename or "upload").stem
    clean = re.sub(r"[^a-zA-Z0-9_-]+", "-", stem).strip("-").lower()
    return (clean[:48] or "asset")


def _detect_image_format(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "JPEG"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "WEBP"
    return None


def _optimize_image(data: bytes, max_dim: int = 1600) -> Tuple[bytes, str, str]:
    """Validate via Pillow, strip EXIF orientation/metadata, and optimize size."""
    try:
        img = Image.open(io.BytesIO(data))
        img.verify()
        img = Image.open(io.BytesIO(data))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid image.",
        ) from exc

    img = ImageOps.exif_transpose(img)
    fmt = (img.format or "JPEG").upper()
    if fmt not in {"JPEG", "PNG", "WEBP"}:
        fmt = "JPEG"

    if max(img.size) > max_dim:
        img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

    out = io.BytesIO()
    if fmt == "PNG":
        img.save(out, format="PNG", optimize=True)
        return out.getvalue(), ".png", "image/png"
    if fmt == "WEBP":
        img.save(out, format="WEBP", quality=86, method=6)
        return out.getvalue(), ".webp", "image/webp"

    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    img.save(out, format="JPEG", quality=86, optimize=True, progressive=True)
    return out.getvalue(), ".jpg", "image/jpeg"


class MediaStorageService:
    """Handles validated media uploads across local, Cloudinary, and S3-compatible providers."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.upload_root = Path(self.settings.UPLOAD_DIR)
        self.upload_root.mkdir(parents=True, exist_ok=True)

    async def save_upload(
        self,
        db: Session,
        upload: UploadFile,
        category: str,
        uploaded_by_id: int | None = None,
        allow_pdf: bool = False,
        allow_image: bool = True,
    ) -> MediaAsset:
        raw_name = upload.filename or "file"
        ext = Path(raw_name).suffix.lower()
        content_type = (upload.content_type or "").lower()
        payload = await upload.read()

        if not payload:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

        is_pdf = allow_pdf and ext in ALLOWED_PDF_EXTENSIONS
        is_image = allow_image and ext in ALLOWED_IMAGE_EXTENSIONS

        if not is_pdf and not is_image:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file type. Allowed formats depend on upload slot (JPG/PNG/WEBP or PDF).",
            )

        if is_pdf:
            if len(payload) > self.settings.MAX_PDF_SIZE_BYTES:
                raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="PDF exceeds 10 MB limit.")
            if content_type and content_type not in ALLOWED_PDF_MIMES:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid PDF MIME type.")
            if not payload.startswith(b"%PDF-"):
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid PDF signature.")
            final_bytes = payload
            final_ext = ".pdf"
            final_mime = "application/pdf"
            file_type = "pdf"
        else:
            if len(payload) > self.settings.MAX_IMAGE_SIZE_BYTES:
                raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image exceeds 5 MB limit.")
            if content_type and content_type not in ALLOWED_IMAGE_MIMES:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid image MIME type.")
            if _detect_image_format(payload) is None:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid image file signature.")
            final_bytes, final_ext, final_mime = _optimize_image(payload)
            file_type = "image"

        safe_stem = _sanitize_filename(raw_name)
        safe_category = re.sub(r"[^a-zA-Z0-9_-]", "", category) or "general"
        unique_name = f"{safe_stem}-{uuid.uuid4().hex[:10]}{final_ext}"
        rel_path = f"{safe_category}/{unique_name}"

        storage_path, public_url = self._store_bytes(rel_path, final_bytes, final_mime, file_type)

        asset = MediaAsset(
            filename=unique_name,
            original_filename=raw_name[:250],
            storage_path=storage_path,
            public_url=public_url,
            file_type=file_type,
            mime_type=final_mime,
            size_bytes=len(final_bytes),
            uploaded_by_id=uploaded_by_id,
        )
        db.add(asset)
        db.commit()
        db.refresh(asset)
        return asset

    def _store_bytes(self, rel_path: str, payload: bytes, mime_type: str, file_type: str) -> Tuple[str, str]:
        provider = self.settings.STORAGE_PROVIDER.lower().strip()

        if provider == "cloudinary" and self.settings.CLOUDINARY_CLOUD_NAME:
            import cloudinary
            import cloudinary.uploader

            cloudinary.config(
                cloud_name=self.settings.CLOUDINARY_CLOUD_NAME,
                api_key=self.settings.CLOUDINARY_API_KEY,
                api_secret=self.settings.CLOUDINARY_API_SECRET,
                secure=True,
            )
            resource_type = "raw" if file_type == "pdf" else "image"
            res = cloudinary.uploader.upload(
                io.BytesIO(payload),
                folder=self.settings.CLOUDINARY_FOLDER,
                public_id=Path(rel_path).stem,
                resource_type=resource_type,
                overwrite=True,
            )
            return res["public_id"], res["secure_url"]

        if provider == "s3" and self.settings.S3_BUCKET:
            import boto3

            client = boto3.client(
                "s3",
                region_name=self.settings.S3_REGION,
                endpoint_url=self.settings.S3_ENDPOINT_URL or None,
                aws_access_key_id=self.settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=self.settings.AWS_SECRET_ACCESS_KEY,
            )
            key = f"{self.settings.CLOUDINARY_FOLDER}/{rel_path}"
            client.put_object(Bucket=self.settings.S3_BUCKET, Key=key, Body=payload, ContentType=mime_type)
            base = self.settings.S3_PUBLIC_BASE_URL.rstrip("/")
            url = f"{base}/{key}" if base else f"https://{self.settings.S3_BUCKET}.s3.amazonaws.com/{key}"
            return key, url

        # Local disk storage fallback/development
        target_path = (self.upload_root / rel_path).resolve()
        if not str(target_path).startswith(str(self.upload_root.resolve())):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid upload path.")
        target_path.parent.mkdir(parents=True, exist_ok=True)
        target_path.write_bytes(payload)
        public_url = f"{self.settings.PUBLIC_MEDIA_URL_PREFIX}/{rel_path}"
        return str(rel_path), public_url

    def resolve_local_path(self, storage_path: str) -> Path | None:
        candidate = (self.upload_root / storage_path).resolve()
        if candidate.exists() and str(candidate).startswith(str(self.upload_root.resolve())):
            return candidate
        return None
