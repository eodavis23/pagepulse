from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@localhost:5432/pagepulse"
    secret_key: str = "dev-secret-key-change-in-production"
    google_books_api_key: str = ""
    anthropic_api_key: str = ""
    access_token_expire_minutes: int = 1440

    class Config:
        env_file = ".env"


settings = Settings()
