from pydantic import BaseModel
from typing import Optional


class BookCreate(BaseModel):
    google_books_id: Optional[str] = None
    title: str
    author: str
    cover_url: Optional[str] = None
    page_count: Optional[int] = None
    genre: Optional[str] = None
    description: Optional[str] = None
    isbn: Optional[str] = None


class BookResponse(BaseModel):
    id: int
    google_books_id: Optional[str]
    title: str
    author: str
    cover_url: Optional[str]
    page_count: Optional[int]
    genre: Optional[str]
    description: Optional[str]
    isbn: Optional[str]

    class Config:
        from_attributes = True


class GoogleBookSearchResult(BaseModel):
    google_books_id: str
    title: str
    author: str
    cover_url: Optional[str]
    page_count: Optional[int]
    genre: Optional[str]
    description: Optional[str]
    isbn: Optional[str]
