from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.reading_log import ReadingLog
from ..models.user import User
from ..schemas.reading_log import ReadingLogCreate, ReadingLogUpdate, ReadingLogResponse
from ..auth import get_current_user

router = APIRouter(prefix="/api/reading-logs", tags=["reading_logs"])


@router.get("", response_model=List[ReadingLogResponse])
def get_reading_logs(
    status_filter: Optional[str] = None,
    format_filter: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(ReadingLog).filter(ReadingLog.user_id == current_user.id)
    if status_filter:
        query = query.filter(ReadingLog.status == status_filter)
    if format_filter:
        query = query.filter(ReadingLog.format == format_filter)
    return query.all()


@router.post("", response_model=ReadingLogResponse, status_code=201)
def create_reading_log(
    log_data: ReadingLogCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reading_log = ReadingLog(user_id=current_user.id, **log_data.model_dump())
    db.add(reading_log)
    db.commit()
    db.refresh(reading_log)
    return reading_log


@router.patch("/{log_id}", response_model=ReadingLogResponse)
def update_reading_log(
    log_id: int,
    updates: ReadingLogUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reading_log = (
        db.query(ReadingLog)
        .filter(ReadingLog.id == log_id, ReadingLog.user_id == current_user.id)
        .first()
    )
    if not reading_log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reading log not found")

    for field, value in updates.model_dump(exclude_unset=True).items():
        setattr(reading_log, field, value)

    db.commit()
    db.refresh(reading_log)
    return reading_log


@router.delete("/{log_id}", status_code=204)
def delete_reading_log(
    log_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reading_log = (
        db.query(ReadingLog)
        .filter(ReadingLog.id == log_id, ReadingLog.user_id == current_user.id)
        .first()
    )
    if not reading_log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reading log not found")

    db.delete(reading_log)
    db.commit()
