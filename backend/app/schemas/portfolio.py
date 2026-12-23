from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


def _clean_optional_url(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    stripped = value.strip()
    if not stripped:
        return None
    if not (stripped.startswith("http://") or stripped.startswith("https://") or stripped.startswith("/")):
        raise ValueError("URL must start with http://, https://, or /")
    return stripped


# --- Auth ---
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=200)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=6, max_length=200)
    new_password: str = Field(..., min_length=8, max_length=200)


# --- Profile ---
class ProfileBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    headline: str = Field(..., min_length=2, max_length=200)
    introduction: str = Field(..., min_length=5, max_length=2000)
    biography: str = Field(..., min_length=5, max_length=8000)
    career_goal: str = Field(..., min_length=5, max_length=2000)
    hobbies: List[str] = Field(default_factory=list)
    technical_interests: List[str] = Field(default_factory=list)
    animated_roles: List[str] = Field(default_factory=list)
    email: EmailStr
    profile_image: str = Field(..., min_length=1, max_length=1024)
    resume_url: Optional[str] = None
    linkedin_url: str = Field(..., min_length=5, max_length=512)
    github_url: str = Field(..., min_length=5, max_length=512)
    graduation_year: int = Field(..., ge=2020, le=2045)

    @field_validator("profile_image", "resume_url", "linkedin_url", "github_url")
    @classmethod
    def check_urls(cls, v: Optional[str]) -> Optional[str]:
        return _clean_optional_url(v)


class ProfileUpdate(ProfileBase):
    profile_asset_id: Optional[int] = None
    resume_asset_id: Optional[int] = None


class ProfileOut(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    profile_asset_id: Optional[int] = None
    resume_asset_id: Optional[int] = None
    updated_at: datetime


# --- Projects ---
class ProjectBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    slug: str = Field(..., min_length=2, max_length=220, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    description: str = Field(..., min_length=5, max_length=2000)
    detailed_description: str = Field(..., min_length=5, max_length=15000)
    technologies: List[str] = Field(default_factory=list)
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    image_url: Optional[str] = None
    image_asset_id: Optional[int] = None
    project_status: str = Field(default="Academic Project", min_length=2, max_length=80)
    featured: bool = False
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("github_url", "live_url", "image_url")
    @classmethod
    def check_optional_urls(cls, v: Optional[str]) -> Optional[str]:
        return _clean_optional_url(v)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class ProjectOut(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Skills ---
class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=2, max_length=80)
    proficiency_level: Optional[str] = Field(default=None, max_length=80)
    description: Optional[str] = Field(default=None, max_length=1000)
    display_order: int = Field(default=0, ge=0, le=1000)


class SkillCreate(SkillBase):
    pass


class SkillUpdate(SkillBase):
    pass


class SkillOut(SkillBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Education ---
class EducationBase(BaseModel):
    institution: str = Field(..., min_length=2, max_length=220)
    degree: str = Field(..., min_length=2, max_length=220)
    department: Optional[str] = Field(default=None, max_length=160)
    academic_year: str = Field(..., min_length=2, max_length=100)
    graduation_year: Optional[int] = Field(default=None, ge=1990, le=2050)
    score: Optional[str] = Field(default=None, max_length=120)
    description: Optional[str] = Field(default=None, max_length=2000)
    display_order: int = Field(default=0, ge=0, le=1000)


class EducationCreate(EducationBase):
    pass


class EducationUpdate(EducationBase):
    pass


class EducationOut(EducationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Certifications ---
class CertificationBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=220)
    issuing_organisation: str = Field(..., min_length=2, max_length=200)
    issue_date: Optional[str] = Field(default=None, max_length=60)
    certificate_image: Optional[str] = None
    certificate_asset_id: Optional[int] = None
    verification_url: Optional[str] = None
    description: Optional[str] = Field(default=None, max_length=2000)
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("certificate_image", "verification_url")
    @classmethod
    def check_cert_urls(cls, v: Optional[str]) -> Optional[str]:
        return _clean_optional_url(v)


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(CertificationBase):
    pass


class CertificationOut(CertificationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Achievements ---
class AchievementBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=220)
    description: str = Field(..., min_length=3, max_length=3000)
    category: str = Field(..., min_length=2, max_length=100)
    achievement_date: Optional[str] = Field(default=None, max_length=60)
    image_url: Optional[str] = None
    image_asset_id: Optional[int] = None
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("image_url")
    @classmethod
    def check_image_url(cls, v: Optional[str]) -> Optional[str]:
        return _clean_optional_url(v)


class AchievementCreate(AchievementBase):
    pass


class AchievementUpdate(AchievementBase):
    pass


class AchievementOut(AchievementBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Contact Messages ---
class ContactSubmitRequest(BaseModel):
    sender_name: str = Field(..., min_length=2, max_length=120)
    sender_email: EmailStr
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=10, max_length=5000)
    website: Optional[str] = Field(default=None, max_length=200)  # honeypot field

    @field_validator("sender_name", "subject", "message")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned


class ContactSubmitResponse(BaseModel):
    id: int
    message: str
    submission_date: datetime


class ContactMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sender_name: str
    sender_email: EmailStr
    subject: str
    message: str
    submission_date: datetime
    status: str


class ContactMessageStatusUpdate(BaseModel):
    status: Literal["new", "read", "replied", "archived"]


# --- Media Assets ---
class MediaAssetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    filename: str
    original_filename: Optional[str] = None
    storage_path: str
    public_url: str
    file_type: str
    mime_type: Optional[str] = None
    size_bytes: int
    uploaded_by_id: Optional[int] = None
    uploaded_at: datetime


# --- Aggregate Public Payload ---
class PortfolioBundleOut(BaseModel):
    profile: Optional[ProfileOut] = None
    projects: List[ProjectOut] = Field(default_factory=list)
    skills: List[SkillOut] = Field(default_factory=list)
    education: List[EducationOut] = Field(default_factory=list)
    certifications: List[CertificationOut] = Field(default_factory=list)
    achievements: List[AchievementOut] = Field(default_factory=list)


class DashboardStatsOut(BaseModel):
    projects_count: int
    skills_count: int
    education_count: int
    certifications_count: int
    achievements_count: int
    unread_messages_count: int
    total_messages_count: int
    media_assets_count: int
