import logging

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.database.session import SessionLocal
from app.models.models import AICategory, AITool, Category, Setting, User, UserRole, Website

logger = logging.getLogger(__name__)


def seed_database() -> None:
    db: Session = SessionLocal()
    try:
        _seed_admin(db)
        _seed_categories(db)
        _seed_ai_tools(db)
        _seed_settings(db)
        db.commit()
    except Exception:
        db.rollback()
        logger.exception("Ma'lumotlar bazasini to'ldirishda xatolik")
    finally:
        db.close()


def _seed_admin(db: Session) -> None:
    admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
    if not admin:
        admin = User(
            email=settings.ADMIN_EMAIL,
            full_name=settings.ADMIN_NAME,
            hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
            role=UserRole.ADMIN,
        )
        db.add(admin)
        db.flush()
        logger.info("Admin foydalanuvchi yaratildi: %s", settings.ADMIN_EMAIL)


def _seed_categories(db: Session) -> None:
    defaults = [
        ("Ish", "#3b82f6", "briefcase"),
        ("AI", "#8b5cf6", "bot"),
        ("Anime", "#ec4899", "tv"),
        ("O'yinlar", "#f59e0b", "gamepad-2"),
        ("Linux", "#22c55e", "terminal"),
        ("Dizayn", "#6366f1", "palette"),
        ("Ta'lim", "#14b8a6", "graduation-cap"),
    ]
    for name, color, icon in defaults:
        exists = db.query(Category).filter(Category.name == name, Category.user_id.is_(None)).first()
        if not exists:
            db.add(Category(name=name, color=color, icon=icon, user_id=None))


def _seed_ai_tools(db: Session) -> None:
    if db.query(AITool).count() > 0:
        return

    tools = [
        AITool(
            name="ChatGPT 4o",
            description="Murakkab muloqot, mantiqiy fikrlash va yaratuvchan vazifalar uchun eng yaxshi AI yordamchi.",
            category=AICategory.CHAT,
            rating=4.9,
            website_url="https://chat.openai.com",
            tags="Chat AI,Mantiqiy fikrlash",
            is_featured=True,
        ),
        AITool(
            name="Midjourney v6",
            description="Yuqori sifatli tasvirlar yaratish uchun professional AI platformasi.",
            category=AICategory.IMAGE,
            rating=4.8,
            website_url="https://midjourney.com",
            tags="Tasvir yaratish,Kreativ",
            is_featured=True,
        ),
        AITool(
            name="GitHub Copilot",
            description="Kod yozishda yordam beruvchi AI dasturchi hamkori.",
            category=AICategory.CODING,
            rating=4.7,
            website_url="https://github.com/features/copilot",
            tags="Dasturlash AI,Dasturlash vositalari",
            is_featured=True,
        ),
        AITool(
            name="Claude 3.5 Sonnet",
            description="Uzun matnlar, tahlil va yaratuvchan yozish uchun kuchli AI modeli.",
            category=AICategory.CHAT,
            rating=4.5,
            website_url="https://claude.ai",
            tags="Chat AI,Matn yozish",
            is_featured=True,
        ),
        AITool(
            name="Runway Gen-3",
            description="Matndan video yaratish va video tahrirlash AI platformasi.",
            category=AICategory.VIDEO,
            rating=4.6,
            website_url="https://runwayml.com",
            tags="Video yaratish,Kreativ",
        ),
        AITool(
            name="Notion AI",
            description="Hujjatlar, rejalashtirish va unumdorlik uchun AI yordamchi.",
            category=AICategory.PRODUCTIVITY,
            rating=4.4,
            website_url="https://notion.so/product/ai",
            tags="Unumdorlik,Hujjatlar",
        ),
        AITool(
            name="Suno AI",
            description="Matndan musiqa va qo'shiq yaratish AI vositasi.",
            category=AICategory.MUSIC,
            rating=4.3,
            website_url="https://suno.com",
            tags="Musiqa AI,Yaratuvchan",
        ),
        AITool(
            name="Perplexity AI",
            description="Manbalar bilan tasdiqlangan javoblar beruvchi tadqiqot AI vositasi.",
            category=AICategory.RESEARCH,
            rating=4.6,
            website_url="https://perplexity.ai",
            tags="Tadqiqot,Manbalar",
        ),
    ]
    db.add_all(tools)


def _seed_settings(db: Session) -> None:
    defaults = [
        ("app_name", "Shaxsiy Raqamli Markaz", "Ilova nomi"),
        ("app_description", "Saytlar, AI vositalar va eslatmalarni boshqarish markazi", "Ilova tavsifi"),
        ("maintenance_mode", "false", "Texnik xizmat rejimi"),
    ]
    for key, value, description in defaults:
        exists = db.query(Setting).filter(Setting.key == key).first()
        if not exists:
            db.add(Setting(key=key, value=value, description=description))
