from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.models import User, Website
from app.schemas.schemas import MessageResponse, WebsiteCreate, WebsiteResponse, WebsiteUpdate

router = APIRouter(prefix="/websites", tags=["Saytlar"])


@router.get("", response_model=list[WebsiteResponse])
def list_websites(
    search: str | None = Query(None),
    category_id: int | None = Query(None),
    favorite_only: bool = Query(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        db.query(Website)
        .options(joinedload(Website.category))
        .filter(Website.user_id == current_user.id)
    )
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(Website.name.ilike(pattern), Website.description.ilike(pattern), Website.url.ilike(pattern))
        )
    if category_id:
        query = query.filter(Website.category_id == category_id)
    if favorite_only:
        query = query.filter(Website.is_favorite.is_(True))
    return query.order_by(Website.updated_at.desc()).all()


@router.get("/recent", response_model=list[WebsiteResponse])
def recent_websites(
    limit: int = Query(10, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Website)
        .options(joinedload(Website.category))
        .filter(Website.user_id == current_user.id, Website.last_opened_at.isnot(None))
        .order_by(Website.last_opened_at.desc())
        .limit(limit)
        .all()
    )


@router.get("/favorites", response_model=list[WebsiteResponse])
def favorite_websites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Website)
        .options(joinedload(Website.category))
        .filter(Website.user_id == current_user.id, Website.is_favorite.is_(True))
        .order_by(Website.updated_at.desc())
        .all()
    )


@router.post("", response_model=WebsiteResponse, status_code=status.HTTP_201_CREATED)
def create_website(
    data: WebsiteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    website = Website(**data.model_dump(), user_id=current_user.id)
    db.add(website)
    db.commit()
    db.refresh(website)
    return website


@router.get("/{website_id}", response_model=WebsiteResponse)
def get_website(
    website_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    website = (
        db.query(Website)
        .options(joinedload(Website.category))
        .filter(Website.id == website_id, Website.user_id == current_user.id)
        .first()
    )
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")
    return website


@router.put("/{website_id}", response_model=WebsiteResponse)
def update_website(
    website_id: int,
    data: WebsiteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    website = db.query(Website).filter(Website.id == website_id, Website.user_id == current_user.id).first()
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(website, key, value)
    db.commit()
    db.refresh(website)
    return website


@router.delete("/{website_id}", response_model=MessageResponse)
def delete_website(
    website_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    website = db.query(Website).filter(Website.id == website_id, Website.user_id == current_user.id).first()
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")
    db.delete(website)
    db.commit()
    return {"message": "Sayt muvaffaqiyatli o'chirildi."}


@router.post("/{website_id}/open", response_model=WebsiteResponse)
def open_website(
    website_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    website = db.query(Website).filter(Website.id == website_id, Website.user_id == current_user.id).first()
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")
    website.last_opened_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(website)
    return website


@router.post("/{website_id}/favorite", response_model=WebsiteResponse)
def toggle_favorite(
    website_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    website = db.query(Website).filter(Website.id == website_id, Website.user_id == current_user.id).first()
    if not website:
        raise HTTPException(status_code=404, detail="Sayt topilmadi.")
    website.is_favorite = not website.is_favorite
    db.commit()
    db.refresh(website)
    return website
