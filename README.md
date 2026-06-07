# PagePulse

A reading tracker with AI-powered book recommendations. Track your books, visualize your reading habits, and get personalized suggestions from an AI book advisor.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Python + FastAPI + SQLAlchemy
- **Database:** PostgreSQL
- **AI:** Claude API for book recommendations

## Getting Started

### Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL

### Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your database URL and API keys
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Database Setup

```bash
createdb pagepulse
```

The tables are auto-created when the backend starts.

## Features

- Search and add books via Google Books API
- Track reading progress (ebooks, physical books, audiobooks)
- View reading stats and streaks
- AI-powered book recommendations via chat
- Wishlist management
