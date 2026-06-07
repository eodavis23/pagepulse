from sqlalchemy import Column, Integer, String, DateTime, Date, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class ReadingLog(Base):
    __tablename__ = "reading_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id"), nullable=False)
    status = Column(String, nullable=False, default="want_to_read")
    format = Column(String, nullable=False, default="ebook")
    start_date = Column(Date)
    finish_date = Column(Date)
    current_page = Column(Integer, default=0)
    rating = Column(Integer)
    notes = Column(String)
    # Audiobook-specific fields
    total_duration_minutes = Column(Integer)
    current_position_minutes = Column(Integer)
    playback_speed = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="reading_logs")
    book = relationship("Book", back_populates="reading_logs")
