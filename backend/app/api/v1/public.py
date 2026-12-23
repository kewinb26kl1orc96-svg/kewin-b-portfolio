import hashlib
from pathlib import Path
from typing import List
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from fastapi.responses import FileResponse, RedirectResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.rate_limit import get_client_ip, rate_limiter
from app.database.session import get_db
from app.models.portfolio import ContactMessage, MediaAsset
from app.repositories.portfolio_repo import (
    achievement_repo,
    certification_repo,
    education_repo,
    get_primary_profile,
    get_project_by_slug,
    project_repo,
    skill_repo,
)
from app.schemas.portfolio import (
    AchievementOut,
    CertificationOut,
    ContactSubmitRequest,
    ContactSubmitResponse,
    EducationOut,
    PortfolioBundleOut,
    ProfileOut,
    ProjectOut,
    SkillOut,
)
from app.services.email_service import send_contact_notification
from app.services.resume_service import ensure_default_resume_file
from app.services.storage_service import MediaStorageService

router = APIRouter(tags=["Public Portfolio"])


@router.get("/health")
def health_check(db: Session = Depends(get_db)) -> dict:
    """Verify API availability and live database connectivity."""
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}


@router.get("/portfolio", response_model=PortfolioBundleOut)
def get_portfolio_bundle(db: Session = Depends(get_db)) -> PortfolioBundleOut:
    """Return full public portfolio data in one optimized query bundle."""
    return PortfolioBundleOut(
        profile=get_primary_profile(db),
        projects=project_repo.list_ordered(db),
        skills=skill_repo.list_ordered(db),
        education=education_repo.list_ordered(db),
        certifications=certification_repo.list_ordered(db),
        achievements=achievement_repo.list_ordered(db),
    )


@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db)):
    profile = get_primary_profile(db)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not initialized.")
    return profile


@router.get("/projects", response_model=List[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return project_repo.list_ordered(db)


@router.get("/projects/{slug}", response_model=ProjectOut)
def get_project(slug: str, db: Session = Depends(get_db)):
    project = get_project_by_slug(db, slug)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    return project


@router.get("/skills", response_model=List[SkillOut])
def list_skills(db: Session = Depends(get_db)):
    return skill_repo.list_ordered(db)


@router.get("/education", response_model=List[EducationOut])
def list_education(db: Session = Depends(get_db)):
    return education_repo.list_ordered(db)


@router.get("/certifications", response_model=List[CertificationOut])
def list_certifications(db: Session = Depends(get_db)):
    return certification_repo.list_ordered(db)


@router.get("/achievements", response_model=List[AchievementOut])
def list_achievements(db: Session = Depends(get_db)):
    return achievement_repo.list_ordered(db)


@router.get("/resume/download")
def download_resume(db: Session = Depends(get_db)):
    """Stream active resume PDF or redirect to remote cloud storage URL."""
    profile = get_primary_profile(db)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")

    if profile.resume_asset_id:
        asset = db.get(MediaAsset, profile.resume_asset_id)
        if asset:
            if asset.public_url.startswith("http://") or asset.public_url.startswith("https://"):
                return RedirectResponse(url=asset.public_url)
            local_file = MediaStorageService().resolve_local_path(asset.storage_path)
            if local_file and local_file.exists():
                return FileResponse(
                    path=str(local_file),
                    media_type="application/pdf",
                    filename="Kewin_B_Resume.pdf",
                )

    generated: Path | None = ensure_default_resume_file(
        db,
        profile,
        education_repo.list_ordered(db),
        skill_repo.list_ordered(db),
        project_repo.list_ordered(db),
        achievement_repo.list_ordered(db),
    )
    if generated and generated.exists():
        return FileResponse(
            path=str(generated),
            media_type="application/pdf",
            filename="Kewin_B_Resume.pdf",
        )
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume PDF unavailable.")


@router.post("/contact", response_model=ContactSubmitResponse, status_code=status.HTTP_201_CREATED)
def submit_contact_message(
    payload: ContactSubmitRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
) -> ContactSubmitResponse:
    """Validate, rate-limit, spam-check, and store contact submissions in PostgreSQL."""
    settings = get_settings()
    ip = get_client_ip(request)
    rate_limiter.check(f"contact:{ip}", max_requests=settings.RATE_LIMIT_CONTACT_PER_MINUTE, window_seconds=60)

    # Honeypot spam check: real users leave hidden 'website' blank
    if payload.website and payload.website.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid form submission.")

    ip_hash = hashlib.sha256(ip.encode("utf-8")).hexdigest()
    msg = ContactMessage(
        sender_name=payload.sender_name,
        sender_email=str(payload.sender_email),
        subject=payload.subject,
        message=payload.message,
        status="new",
        ip_hash=ip_hash,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    background_tasks.add_task(
        send_contact_notification,
        msg.sender_name,
        msg.sender_email,
        msg.subject,
        msg.message,
    )

    return ContactSubmitResponse(
        id=msg.id,
        message="Thank you — your message has been received.",
        submission_date=msg.submission_date,
    )
