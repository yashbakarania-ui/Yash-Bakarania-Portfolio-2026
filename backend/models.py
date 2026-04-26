"""Pydantic v2 models for content + admin."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ===== Auth =====
class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: dict


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=128)


# ===== Inquiry =====
ALLOWED_SERVICES = {"3D Animation", "Motion Graphics", "AI Storytelling", "Editing", "Other"}
ALLOWED_BUDGETS = {"< $5k", "$5k–$15k", "$15k–$40k", "$40k+"}


class InquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    company: Optional[str] = Field(default="", max_length=160)
    service: str
    budget: str
    message: str = Field(..., min_length=5, max_length=3000)

    @field_validator("name", "company", "message")
    @classmethod
    def _strip(cls, v):
        return v.strip() if isinstance(v, str) else v

    @field_validator("service")
    @classmethod
    def _svc(cls, v: str) -> str:
        if v not in ALLOWED_SERVICES:
            raise ValueError(f"service must be one of {sorted(ALLOWED_SERVICES)}")
        return v

    @field_validator("budget")
    @classmethod
    def _bdg(cls, v: str) -> str:
        if v not in ALLOWED_BUDGETS:
            raise ValueError(f"budget must be one of {sorted(ALLOWED_BUDGETS)}")
        return v


class Inquiry(BaseModel):
    id: str
    name: str
    email: EmailStr
    company: Optional[str] = ""
    service: str
    budget: str
    message: str
    created_at: datetime
    source: str = "website"


# ===== Works =====
class WorkBase(BaseModel):
    index: str = ""
    title: str
    client: str = ""
    year: str = ""
    category: str = ""
    span: str = "small"   # small | large
    poster: str = ""
    video_url: str = ""
    desc: str = ""
    order: int = 0


class WorkCreate(WorkBase):
    pass


class Work(WorkBase):
    id: str
    created_at: datetime
    updated_at: datetime


# ===== Showreel (singleton) =====
class Showreel(BaseModel):
    title: str = "Showreel — 2025"
    duration: str = "01:48"
    poster: str = ""
    youtube_id: str = ""
    updated_at: Optional[datetime] = None


# ===== Testimonials =====
class TestimonialBase(BaseModel):
    quote: str
    name: str
    role: str = ""
    order: int = 0


class TestimonialCreate(TestimonialBase):
    pass


class Testimonial(TestimonialBase):
    id: str
    created_at: datetime
    updated_at: datetime


# ===== Services =====
class ServiceBase(BaseModel):
    number: str = "/ 01"
    title: str
    blurb: str = ""
    tags: List[str] = Field(default_factory=list)
    order: int = 0


class ServiceCreate(ServiceBase):
    pass


class Service(ServiceBase):
    id: str
    created_at: datetime
    updated_at: datetime


# ===== Skills =====
class SkillBase(BaseModel):
    name: str
    level: int = Field(default=80, ge=0, le=100)
    family: str = ""
    years: int = Field(default=1, ge=0, le=80)
    order: int = 0


class SkillCreate(SkillBase):
    pass


class Skill(SkillBase):
    id: str
    created_at: datetime
    updated_at: datetime


# ===== Journey =====
class JourneyBase(BaseModel):
    year: str
    chapter: str = ""
    title: str
    body: str = ""
    tag: str = ""
    order: int = 0


class JourneyCreate(JourneyBase):
    pass


class Journey(JourneyBase):
    id: str
    created_at: datetime
    updated_at: datetime


# ===== SEO (singleton) =====
class SEO(BaseModel):
    title: str = "Yash Bakarania — Motion Artist"
    description: str = "3D Animation & Motion Graphics. From still ideas to moving stories."
    keywords: str = "motion artist, 3d animation, motion graphics, after effects, blender, unreal engine, ai storytelling"
    og_image: str = ""
    og_url: str = ""
    twitter_handle: str = "@yash_bakaraniya"
    theme_color: str = "#FF5F1F"
    favicon_url: str = ""
    updated_at: Optional[datetime] = None
