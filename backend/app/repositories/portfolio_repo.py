from typing import Generic, List, Optional, Type, TypeVar
from pydantic import BaseModel
from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session

from app.database.session import Base
from app.models.portfolio import (
    Achievement,
    AdminUser,
    Certification,
    ContactMessage,
    Education,
    MediaAsset,
    Profile,
    Project,
    Skill,
)

ModelType = TypeVar("ModelType", bound=Base)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)


class CRUDRepository(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    """Generic SQLAlchemy repository to eliminate duplicated CRUD boilerplate."""

    def __init__(self, model: Type[ModelType]) -> None:
        self.model = model

    def get(self, db: Session, obj_id: int) -> Optional[ModelType]:
        return db.get(self.model, obj_id)

    def list_ordered(self, db: Session) -> List[ModelType]:
        stmt = select(self.model)
        if hasattr(self.model, "display_order"):
            stmt = stmt.order_by(asc(getattr(self.model, "display_order")), asc(self.model.id))
        elif hasattr(self.model, "submission_date"):
            stmt = stmt.order_by(desc(getattr(self.model, "submission_date")))
        else:
            stmt = stmt.order_by(asc(self.model.id))
        return list(db.scalars(stmt).all())

    def count(self, db: Session) -> int:
        return int(db.scalar(select(func.count()).select_from(self.model)) or 0)

    def create(self, db: Session, data: CreateSchemaType) -> ModelType:
        obj = self.model(**data.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj

    def update(self, db: Session, obj: ModelType, data: UpdateSchemaType) -> ModelType:
        for field, value in data.model_dump().items():
            setattr(obj, field, value)
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj

    def delete(self, db: Session, obj: ModelType) -> None:
        db.delete(obj)
        db.commit()


project_repo = CRUDRepository[Project, BaseModel, BaseModel](Project)
skill_repo = CRUDRepository[Skill, BaseModel, BaseModel](Skill)
education_repo = CRUDRepository[Education, BaseModel, BaseModel](Education)
certification_repo = CRUDRepository[Certification, BaseModel, BaseModel](Certification)
achievement_repo = CRUDRepository[Achievement, BaseModel, BaseModel](Achievement)
message_repo = CRUDRepository[ContactMessage, BaseModel, BaseModel](ContactMessage)
media_repo = CRUDRepository[MediaAsset, BaseModel, BaseModel](MediaAsset)


def get_project_by_slug(db: Session, slug: str) -> Optional[Project]:
    return db.scalar(select(Project).where(Project.slug == slug))


def get_admin_by_username(db: Session, username: str) -> Optional[AdminUser]:
    return db.scalar(select(AdminUser).where(AdminUser.username == username))


def get_primary_profile(db: Session) -> Optional[Profile]:
    return db.scalar(select(Profile).order_by(asc(Profile.id)).limit(1))
