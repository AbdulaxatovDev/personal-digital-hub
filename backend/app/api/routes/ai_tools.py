from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin, get_current_user
from app.database.session import get_db
from app.models.models import AITool, User
from app.schemas.schemas import AICategory, AIToolCreate, AIToolResponse, AIToolUpdate, MessageResponse

router = APIRouter(prefix="/ai-tools", tags=["AI vositalari"])


@router.get("", response_model=list[AIToolResponse])
def list_ai_tools(
    search: str | None = Query(None),
    category: AICategory | None = Query(None),
    featured_only: bool = Query(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(AITool)
    if search:
        pattern = f"%{search}%"
        query = query.filter(or_(AITool.name.ilike(pattern), AITool.description.ilike(pattern)))
    if category:
        query = query.filter(AITool.category == category)
    if featured_only:
        query = query.filter(AITool.is_featured.is_(True))
    return query.order_by(AITool.rating.desc()).all()


@router.get("/{tool_id}", response_model=AIToolResponse)
def get_ai_tool(
    tool_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tool = db.query(AITool).filter(AITool.id == tool_id).first()
    if not tool:
        raise HTTPException(status_code=404, detail="AI vositasi topilmadi.")
    return tool


@router.post("", response_model=AIToolResponse, status_code=status.HTTP_201_CREATED)
def create_ai_tool(
    data: AIToolCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    tool = AITool(**data.model_dump())
    db.add(tool)
    db.commit()
    db.refresh(tool)
    return tool


@router.put("/{tool_id}", response_model=AIToolResponse)
def update_ai_tool(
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


@router.delete("/{tool_id}", response_model=MessageResponse)
def delete_ai_tool(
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
