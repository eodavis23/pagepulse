from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.orm import relationship
from ..database import Base


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    google_books_id = Column(String, unique=True, index=True)
    title = Column(String, nullable=False)
    author = Column(String, nullable=False)
    cover_url = Column(String)
    page_count = Column(Integer)
    genre = Column(String)
    description = Column(Text)
    isbn = Column(String)

    reading_logs = relationship("ReadingLog", back_populates="book")
