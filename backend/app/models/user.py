from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    display_name = Column(String, nullable=False)
    yearly_goal = Column(Integer, default=12)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    reading_logs = relationship("ReadingLog", back_populates="user")
    chat_messages = relationship("ChatMessage", back_populates="user")
