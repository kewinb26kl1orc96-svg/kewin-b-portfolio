import io
from pathlib import Path
from typing import Iterable, Optional
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.portfolio import Achievement, Education, MediaAsset, Profile, Project, Skill


def generate_resume_pdf_bytes(
    profile: Profile,
    education: Iterable[Education],
    skills: Iterable[Skill],
    projects: Iterable[Project],
    achievements: Iterable[Achievement],
) -> bytes:
    """Build a factual, ATS-clean single-page PDF resume solely from stored database records."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title=f"{profile.full_name} — Resume",
    )

    styles = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "Name",
        parent=styles["Heading1"],
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0F172A"),
        spaceAfter=2,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor("#B45309"),
        spaceAfter=4,
    )
    contact_style = ParagraphStyle(
        "Contact",
        parent=styles["Normal"],
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
        spaceAfter=8,
    )
    section_style = ParagraphStyle(
        "Section",
        parent=styles["Heading2"],
        fontSize=11,
        leading=14,
        textColor=colors.HexColor("#1E3A5F"),
        spaceBefore=8,
        spaceAfter=3,
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontSize=9.3,
        leading=13.2,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=3,
    )

    story = [
        Paragraph(profile.full_name, name_style),
        Paragraph(profile.headline, subtitle_style),
        Paragraph(
            f"Portfolio: https://kewinb26kl1orc96-svg.github.io/kewin-b-portfolio/  |  Email: {profile.email}  |  LinkedIn: {profile.linkedin_url}  |  GitHub: {profile.github_url}",
            contact_style,
        ),
        HRFlowable(width="100%", thickness=0.8, color=colors.HexColor("#CBD5E1"), spaceAfter=6),
        Paragraph("SUMMARY & CAREER GOAL", section_style),
        Paragraph(f"{profile.introduction} {profile.career_goal}", body_style),
    ]

    edu_list = list(education)
    if edu_list:
        story.append(Paragraph("EDUCATION", section_style))
        for item in edu_list:
            score_part = f" — Score: {item.score}" if item.score else ""
            grad_part = f" (Expected Graduation: {item.graduation_year})" if item.graduation_year else ""
            story.append(
                Paragraph(
                    f"<b>{item.degree}</b> — {item.institution} ({item.academic_year}{grad_part}){score_part}",
                    body_style,
                )
            )

    skill_list = list(skills)
    if skill_list:
        story.append(Paragraph("SKILLS & TECHNICAL INTERESTS", section_style))
        grouped: dict[str, list[str]] = {}
        for sk in skill_list:
            grouped.setdefault(sk.category, []).append(sk.name)
        for cat, names in grouped.items():
            story.append(Paragraph(f"<b>{cat}:</b> {', '.join(names)}", body_style))

    proj_list = list(projects)
    if proj_list:
        story.append(Paragraph("PROJECTS", section_style))
        for proj in proj_list:
            techs = f" [{', '.join(proj.technologies)}]" if proj.technologies else ""
            story.append(Paragraph(f"<b>{proj.title}</b>{techs}: {proj.description}", body_style))

    ach_list = list(achievements)
    if ach_list:
        story.append(Paragraph("ACTIVITIES & ACHIEVEMENTS", section_style))
        for ach in ach_list:
            story.append(Paragraph(f"<b>{ach.title}</b>: {ach.description}", body_style))

    if profile.hobbies:
        story.append(Paragraph("PERSONAL INTERESTS", section_style))
        story.append(Paragraph(", ".join(profile.hobbies), body_style))

    story.append(Spacer(1, 4))
    doc.build(story)
    return buffer.getvalue()


def ensure_default_resume_file(
    db: Session,
    profile: Profile,
    education: Iterable[Education],
    skills: Iterable[Skill],
    projects: Iterable[Project],
    achievements: Iterable[Achievement],
    force_regenerate: bool = False,
) -> Optional[Path]:
    """Generate and persist the default resume PDF if absent or requested."""
    settings = get_settings()
    upload_dir = Path(settings.UPLOAD_DIR) / "resumes"
    upload_dir.mkdir(parents=True, exist_ok=True)
    default_path = upload_dir / "kewin-b-resume.pdf"

    if force_regenerate or not default_path.exists():
        pdf_bytes = generate_resume_pdf_bytes(profile, education, skills, projects, achievements)
        default_path.write_bytes(pdf_bytes)

        if force_regenerate or not profile.resume_url:
            asset = MediaAsset(
                filename="kewin-b-resume.pdf",
                original_filename="Kewin_B_Resume.pdf",
                storage_path="resumes/kewin-b-resume.pdf",
                public_url=f"{settings.PUBLIC_MEDIA_URL_PREFIX}/resumes/kewin-b-resume.pdf",
                file_type="pdf",
                mime_type="application/pdf",
                size_bytes=len(pdf_bytes),
            )
            db.add(asset)
            db.commit()
            db.refresh(asset)
            profile.resume_asset_id = asset.id
            profile.resume_url = "/api/v1/resume/download"
            db.add(profile)
            db.commit()

    return default_path
