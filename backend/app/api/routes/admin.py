from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_admin
from app.core.security import get_password_hash
from app.database.session import get_db
from app.models.models import AITool, Category, Note, Setting, User, UserRole, Website
from app.schemas.schemas import (
    AIToolCreate,
    AIToolResponse,
    AIToolUpdate,
    CategoryCreate,
    CategoryResponse,
    DashboardStats,
    MessageResponse,
    SettingCreate,
    SettingResponse,
    SettingUpdate,
    UserResponse,
    UserUpdate,
    WebsiteCreate,
    WebsiteResponse,
    WebsiteUpdate,
)

router = APIRouter(prefix="/admin", tags=["Admin panel"])


@router.get("/stats", response_model=DashboardStats)
def admin_stats(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    return DashboardStats(
        total_websites=db.query(func.count(Website.id)).scalar() or 0,
        active_notes=db.query(func.count(Note.id)).scalar() or 0,
        ai_tools_used=db.query(func.count(AITool.id)).scalar() or 0,
        total_categories=db.query(func.count(Category.id)).scalar() or 0,
    )


@router.get("/users", response_model=list[UserResponse])
def list_users(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.put("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    data: UserUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi.")
    for key, value in data.model_dump(exclude_unset=True).items():
        if key == "password" and value:
            user.hashed_password = get_password_hash(value)
        elif key != "password":
            setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return user


@router.delete("/users/{user_id}", response_model=MessageResponse)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="O'zingizni o'chira olmaysiz.")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi.")
    db.delete(user)
    db.commit()
    return {"message": "Foydalanuvchi muvaffaqiyatli o'chirildi."}


@router.patch("/users/{user_id}/toggle-active", response_model=UserResponse)
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="O'zingizning holatini o'zgartira olmaysiz.")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi.")
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user


@router.get("/websites", response_model=list[WebsiteResponse])
def admin_list_websites(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    return db.query(Website).options(joinedload(Website.category)).order_by(Website.created_at.desc()).all()


@router.post("/websites", response_model=WebsiteResponse, status_code=status.HTTP_201_CREATED)
def admin_create_website(
    data: WebsiteCreate,
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi.")
    website = Website(**data.model_dump(), user_id=user_id)
    db.add(website)
    db.commit()
    db.refresh(website)
    return website


@router.put("/websites/{website_id}", response_model=WebsiteResponse)
def admin_update_website(
    website_id: int,
    data: WebsiteUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    website = db.query(Website).filter(Website.id == website_id).first()
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(website, key, value)
    db.commit()
    db.refresh(website)
    return website


@router.delete("/websites/{website_id}", response_model=MessageResponse)
def admin_delete_website(
    website_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    website = db.query(Website).filter(Website.id == website_id).first()
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")
    db.delete(website)
    db.commit()
    return {"message": "Sayt muvaffaqiyatli o'chirildi."}


@router.get("/ai-tools", response_model=list[AIToolResponse])
def admin_list_ai_tools(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    return db.query(AITool).order_by(AITool.created_at.desc()).all()


@router.post("/ai-tools", response_model=AIToolResponse, status_code=status.HTTP_201_CREATED)
def admin_create_ai_tool(
    data: AIToolCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    tool = AITool(**data.model_dump())
    db.add(tool)
    db.commit()
    db.refresh(tool)
    return tool


@router.put("/ai-tools/{tool_id}", response_model=AIToolResponse)
def admin_update_ai_tool(
    tool_id: int,
    data: AIToolUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    tool = db.query(AITool).filter(AITool.id == tool_id).first()
    if not tool:
        raise HTTPException(status_code=404, detail="AI vositasi topilmadi.")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(tool, key, value)
    db.commit()
    db.refresh(tool)
    return tool


@router.delete("/ai-tools/{tool_id}", response_model=MessageResponse)
def admin_delete_ai_tool(
    tool_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    tool = db.query(AITool).filter(AITool.id == tool_id).first()
    if not tool:
        raise HTTPException(status_code=404, detail="AI vositasi topilmadi.")
    db.delete(tool)
    db.commit()
    return {"message": "AI vositasi muvaffaqiyatli o'chirildi."}


@router.get("/categories", response_model=list[CategoryResponse])
def admin_list_categories(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    return db.query(Category).order_by(Category.name).all()


@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    category = Category(**data.model_dump(), user_id=None)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}", response_model=MessageResponse)
def admin_delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Kategoriya topilmadi.")
    db.delete(category)
    db.commit()
    return {"message": "Kategoriya muvaffaqiyatli o'chirildi."}


@router.get("/settings", response_model=list[SettingResponse])
def list_settings(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    return db.query(Setting).order_by(Setting.key).all()


@router.post("/settings", response_model=SettingResponse, status_code=status.HTTP_201_CREATED)
def create_setting(
    data: SettingCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    existing = db.query(Setting).filter(Setting.key == data.key).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu sozlama kaliti allaqachon mavjud.")
    setting = Setting(**data.model_dump())
    db.add(setting)
    db.commit()
    db.refresh(setting)
    return setting


@router.put("/settings/{setting_id}", response_model=SettingResponse)
def update_setting(
    setting_id: int,
    data: SettingUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    setting = db.query(Setting).filter(Setting.id == setting_id).first()
    if not setting:
        raise HTTPException(status_code=404, detail="Sozlama topilmadi.")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(setting, key, value)
    db.commit()
    db.refresh(setting)
    return setting
