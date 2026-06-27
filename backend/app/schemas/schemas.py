from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class AICategory(str, Enum):
    CHAT = "chat_ai"
    IMAGE = "image_gen"
    VIDEO = "video_gen"
    CODING = "coding_ai"
    PRODUCTIVITY = "productivity_ai"
    MUSIC = "music_ai"
    RESEARCH = "research_ai"


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: int | None = None


class UserBase(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)


class UserCreate(UserBase):
    password: str = Field(min_length=6, max_length=128)


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=255)
    avatar_url: str | None = None
    password: str | None = Field(default=None, min_length=6, max_length=128)


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: UserRole
    is_active: bool
    avatar_url: str | None = None
    created_at: datetime


class CategoryBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    color: str = "#6366f1"
    icon: str | None = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    color: str | None = None
    icon: str | None = None


class CategoryResponse(CategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None = None
    created_at: datetime


class WebsiteBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    url: str = Field(min_length=1, max_length=500)
    description: str | None = None
    logo_url: str | None = None
    rating: float = Field(default=0.0, ge=0, le=5)
    category_id: int | None = None


class WebsiteCreate(WebsiteBase):
    pass


class WebsiteUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    url: str | None = Field(default=None, min_length=1, max_length=500)
    description: str | None = None
    logo_url: str | None = None
    rating: float | None = Field(default=None, ge=0, le=5)
    category_id: int | None = None
    is_favorite: bool | None = None


class WebsiteResponse(WebsiteBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    is_favorite: bool
    last_opened_at: datetime | None = None
    user_id: int
    created_at: datetime
    updated_at: datetime
    category: CategoryResponse | None = None


class AIToolBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    category: AICategory
    rating: float = Field(default=0.0, ge=0, le=5)
    logo_url: str | None = None
    website_url: str = Field(min_length=1, max_length=500)
    tags: str | None = None
    is_featured: bool = False


class AIToolCreate(AIToolBase):
    pass


class AIToolUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    category: AICategory | None = None
    rating: float | None = Field(default=None, ge=0, le=5)
    logo_url: str | None = None
    website_url: str | None = Field(default=None, min_length=1, max_length=500)
    tags: str | None = None
    is_featured: bool | None = None


class AIToolResponse(AIToolBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class NoteBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    content: str | None = None
    tags: str | None = None
    is_pinned: bool = False


class NoteCreate(NoteBase):
    pass


class NoteUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    content: str | None = None
    tags: str | None = None
    is_pinned: bool | None = None


class NoteResponse(NoteBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime


class SettingBase(BaseModel):
    key: str = Field(min_length=1, max_length=100)
    value: str
    description: str | None = None


class SettingCreate(SettingBase):
    pass


class SettingUpdate(BaseModel):
    value: str | None = None
    description: str | None = None


class SettingResponse(SettingBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    updated_at: datetime


class DashboardStats(BaseModel):
    total_websites: int
    active_notes: int
    ai_tools_used: int
    total_categories: int


class SearchResult(BaseModel):
    websites: list[WebsiteResponse]
    ai_tools: list[AIToolResponse]
    notes: list[NoteResponse]


class MessageResponse(BaseModel):
    message: str
