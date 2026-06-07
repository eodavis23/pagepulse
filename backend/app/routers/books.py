from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.book import Book
from ..schemas.book import BookCreate, BookResponse, GoogleBookSearchResult
from ..services.google_books import search_google_books
from ..auth import get_current_user
from ..models.user import User

router = APIRouter(prefix="/api/books", tags=["books"])


@router.get("/search", response_model=List[GoogleBookSearchResult])
async def search_books(
    q: str = Query(..., min_length=1),
    _current_user: User = Depends(get_current_user),
):
    return await search_google_books(q)


@router.post("", response_model=BookResponse, status_code=201)
def create_book(
    book_data: BookCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    if book_data.google_books_id:
        existing = (
            db.query(Book)
            .filter(Book.google_books_id == book_data.google_books_id)
            .first()
        )
        if existing:
            return existing

    book = Book(**book_data.model_dump())
    db.add(book)
    db.commit()
    db.refresh(book)
    return book
