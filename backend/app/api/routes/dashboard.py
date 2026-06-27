from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.models import AITool, Category, Note, User, Website
from app.schemas.schemas import DashboardStats, SearchResult

router = APIRouter(tags=["Boshqaruv"])


@router.get("/dashboard/stats", response_model=DashboardStats)
def dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_websites = db.query(func.count(Website.id)).filter(Website.user_id == current_user.id).scalar() or 0
    active_notes = db.query(func.count(Note.id)).filter(Note.user_id == current_user.id).scalar() or 0
    ai_tools_used = db.query(func.count(AITool.id)).scalar() or 0
    total_categories = (
        db.query(func.count(Category.id))
        .filter((Category.user_id == current_user.id) | (Category.user_id.is_(None)))
        .scalar()
        or 0
    )
    return DashboardStats(
        total_websites=total_websites,
        active_notes=active_notes,
        ai_tools_used=ai_tools_used,
        total_categories=total_categories,
    )


@router.get("/search", response_model=SearchResult)
def global_search(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    pattern = f"%{q}%"
    websites = (
        db.query(Website)
        .options(joinedload(Website.category))
        .filter(
            Website.user_id == current_user.id,
            or_(Website.name.ilike(pattern), Website.description.ilike(pattern), Website.url.ilike(pattern)),
        )
        .limit(20)
        .all()
    )
    ai_tools = (
        db.query(AITool)
        .filter(or_(AITool.name.ilike(pattern), AITool.description.ilike(pattern)))
        .limit(20)
        .all()
    )
    notes = (
        db.query(Note)
        .filter(
            Note.user_id == current_user.id,
            or_(Note.title.ilike(pattern), Note.content.ilike(pattern), Note.tags.ilike(pattern)),
        )
        .limit(20)
        .all()
    )
    return SearchResult(websites=websites, ai_tools=ai_tools, notes=notes)
