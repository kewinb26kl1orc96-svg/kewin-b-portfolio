from typing import List, Type
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin
from app.database.session import get_db
from app.models.portfolio import (
    AdminUser,
    ContactMessage,
    MediaAsset,
)
from app.repositories.portfolio_repo import (
    CRUDRepository,
    achievement_repo,
    certification_repo,
    education_repo,
    get_primary_profile,
    get_project_by_slug,
    media_repo,
    message_repo,
    project_repo,
    skill_repo,
)
from app.schemas.portfolio import (
    AchievementCreate,
    AchievementOut,
    AchievementUpdate,
    CertificationCreate,
    CertificationOut,
    CertificationUpdate,
    ContactMessageOut,
    ContactMessageStatusUpdate,
    DashboardStatsOut,
    EducationCreate,
    EducationOut,
    EducationUpdate,
    MediaAssetOut,
    ProfileOut,
    ProfileUpdate,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    SkillCreate,
    SkillOut,
    SkillUpdate,
)
from app.services.resume_service import ensure_default_resume_file
from app.services.storage_service import MediaStorageService

router = APIRouter(
    prefix="/admin",
    tags=["Admin CMS"],
    dependencies=[Depends(get_current_admin)],
)


def _register_entity_crud(
    target_router: APIRouter,
    resource_path: str,
    repo: CRUDRepository,
    create_schema: Type[BaseModel],
    update_schema: Type[BaseModel],
    out_schema: Type[BaseModel],
    entity_label: str,
    unique_slug_check: bool = False,
) -> None:
    """Register standard admin list/create/update/delete routes without duplicating logic."""

    @target_router.get(f"/{resource_path}", response_model=List[out_schema])  # type: ignore[valid-type]
    def list_items(db: Session = Depends(get_db)):
        return repo.list_ordered(db)

    @target_router.post(
        f"/{resource_path}",
        response_model=out_schema,
        status_code=status.HTTP_201_CREATED,
    )
    def create_item(payload: create_schema, db: Session = Depends(get_db)):  # type: ignore[valid-type]
        if unique_slug_check and hasattr(payload, "slug"):
            if get_project_by_slug(db, getattr(payload, "slug")):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="A project with this slug already exists.",
                )
        return repo.create(db, payload)

    @target_router.put(f"/{resource_path}/{{item_id}}", response_model=out_schema)
    def update_item(item_id: int, payload: update_schema, db: Session = Depends(get_db)):  # type: ignore[valid-type]
        existing = repo.get(db, item_id)
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{entity_label} not found.")
        if unique_slug_check and hasattr(payload, "slug"):
            conflict = get_project_by_slug(db, getattr(payload, "slug"))
            if conflict and conflict.id != item_id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Another project already uses this slug.",
                )
        return repo.update(db, existing, payload)

    @target_router.delete(f"/{resource_path}/{{item_id}}", status_code=status.HTTP_204_NO_CONTENT)
    def delete_item(item_id: int, db: Session = Depends(get_db)) -> None:
        existing = repo.get(db, item_id)
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{entity_label} not found.")
        repo.delete(db, existing)


_register_entity_crud(
    router, "projects", project_repo, ProjectCreate, ProjectUpdate, ProjectOut, "Project", unique_slug_check=True
)
_register_entity_crud(router, "skills", skill_repo, SkillCreate, SkillUpdate, SkillOut, "Skill")
_register_entity_crud(router, "education", education_repo, EducationCreate, EducationUpdate, EducationOut, "Education")
_register_entity_crud(
    router,
    "certifications",
    certification_repo,
    CertificationCreate,
    CertificationUpdate,
    CertificationOut,
    "Certification",
)
_register_entity_crud(
    router, "achievements", achievement_repo, AchievementCreate, AchievementUpdate, AchievementOut, "Achievement"
)


@router.get("/dashboard/stats", response_model=DashboardStatsOut)
def get_dashboard_stats(db: Session = Depends(get_db)) -> DashboardStatsOut:
    unread_messages = int(
        db.scalar(select(func.count()).select_from(ContactMessage).where(ContactMessage.status == "new")) or 0
    )
    return DashboardStatsOut(
        projects_count=project_repo.count(db),
        skills_count=skill_repo.count(db),
        education_count=education_repo.count(db),
        certifications_count=certification_repo.count(db),
        achievements_count=achievement_repo.count(db),
        unread_messages_count=unread_messages,
        total_messages_count=message_repo.count(db),
        media_assets_count=media_repo.count(db),
    )


@router.put("/profile", response_model=ProfileOut)
def update_profile(payload: ProfileUpdate, db: Session = Depends(get_db)):
    profile = get_primary_profile(db)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    for field, value in payload.model_dump().items():
        setattr(profile, field, value)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.post("/profile/photo", response_model=ProfileOut)
async def upload_profile_photo(
    file: UploadFile = File(...),
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    profile = get_primary_profile(db)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    asset = await MediaStorageService().save_upload(
        db, file, category="images", uploaded_by_id=current_admin.id, allow_pdf=False, allow_image=True
    )
    profile.profile_image = asset.public_url
    profile.profile_asset_id = asset.id
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.post("/resume", response_model=MediaAssetOut)
async def upload_resume_pdf(
    file: UploadFile = File(...),
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    profile = get_primary_profile(db)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    asset = await MediaStorageService().save_upload(
        db, file, category="resumes", uploaded_by_id=current_admin.id, allow_pdf=True, allow_image=False
    )
    profile.resume_asset_id = asset.id
    profile.resume_url = "/api/v1/resume/download"
    db.add(profile)
    db.commit()
    return asset


@router.post("/resume/generate", response_model=ProfileOut)
def regenerate_resume_from_profile(db: Session = Depends(get_db)):
    profile = get_primary_profile(db)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    ensure_default_resume_file(
        db,
        profile,
        education_repo.list_ordered(db),
        skill_repo.list_ordered(db),
        project_repo.list_ordered(db),
        achievement_repo.list_ordered(db),
        force_regenerate=True,
    )
    db.refresh(profile)
    return profile


@router.post("/media/upload", response_model=MediaAssetOut, status_code=status.HTTP_201_CREATED)
async def upload_media_asset(
    file: UploadFile = File(...),
    category: str = Form("projects"),
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    allow_pdf = category in {"certificates", "resumes"}
    return await MediaStorageService().save_upload(
        db, file, category=category, uploaded_by_id=current_admin.id, allow_pdf=allow_pdf, allow_image=True
    )


@router.get("/media", response_model=List[MediaAssetOut])
def list_media_assets(db: Session = Depends(get_db)):
    return media_repo.list_ordered(db)


@router.delete("/media/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_media_asset(asset_id: int, db: Session = Depends(get_db)) -> None:
    asset = db.get(MediaAsset, asset_id)
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media asset not found.")
    local_file = MediaStorageService().resolve_local_path(asset.storage_path)
    if local_file and local_file.exists():
        local_file.unlink(missing_ok=True)
    media_repo.delete(db, asset)


@router.get("/messages", response_model=List[ContactMessageOut])
def list_contact_messages(db: Session = Depends(get_db)):
    return message_repo.list_ordered(db)


@router.patch("/messages/{message_id}", response_model=ContactMessageOut)
def update_contact_message_status(
    message_id: int,
    payload: ContactMessageStatusUpdate,
    db: Session = Depends(get_db),
):
    msg = db.get(ContactMessage, message_id)
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    msg.status = payload.status
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contact_message(message_id: int, db: Session = Depends(get_db)) -> None:
    msg = db.get(ContactMessage, message_id)
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    message_repo.delete(db, msg)
