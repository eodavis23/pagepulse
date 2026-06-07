from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .models import User, Book, ReadingLog, ChatMessage
from .routers import auth, books, reading_logs

Base.metadata.create_all(bind=engine)

app = FastAPI(title="PagePulse", version="0.1.0", redirect_slashes=False)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(books.router)
app.include_router(reading_logs.router)


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
