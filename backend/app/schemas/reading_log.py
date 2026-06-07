from pydantic import BaseModel
from typing import Optional
from datetime import date
from .book import BookResponse


class ReadingLogCreate(BaseModel):
    book_id: int
    status: str = "want_to_read"
    format: str = "ebook"
    start_date: Optional[date] = None
    current_page: Optional[int] = 0
    total_duration_minutes: Optional[int] = None
    current_position_minutes: Optional[int] = None
    playback_speed: Optional[float] = None


class ReadingLogUpdate(BaseModel):
    status: Optional[str] = None
    current_page: Optional[int] = None
    start_date: Optional[date] = None
    finish_date: Optional[date] = None
    rating: Optional[int] = None
    notes: Optional[str] = None
    current_position_minutes: Optional[int] = None
    playback_speed: Optional[float] = None


class ReadingLogResponse(BaseModel):
    id: int
    user_id: int
    book_id: int
    status: str
    format: str
    start_date: Optional[date]
    finish_date: Optional[date]
    current_page: Optional[int]
    rating: Optional[int]
    notes: Optional[str]
    total_duration_minutes: Optional[int]
    current_position_minutes: Optional[int]
    playback_speed: Optional[float]
    book: BookResponse

    class Config:
        from_attributes = True
