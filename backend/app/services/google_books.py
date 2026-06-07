import httpx
from typing import List
from ..schemas.book import GoogleBookSearchResult
from ..config import settings

GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes"


async def search_google_books(query: str) -> List[GoogleBookSearchResult]:
    params = {"q": query, "maxResults": 10}
    if settings.google_books_api_key:
        params["key"] = settings.google_books_api_key

    async with httpx.AsyncClient() as client:
        response = await client.get(GOOGLE_BOOKS_URL, params=params)
        response.raise_for_status()

    data = response.json()
    results = []

    for item in data.get("items", []):
        info = item.get("volumeInfo", {})
        identifiers = info.get("industryIdentifiers", [])
        isbn = next((i["identifier"] for i in identifiers if i["type"] == "ISBN_13"), None)

        image_links = info.get("imageLinks", {})
        cover_url = image_links.get("thumbnail", "").replace("http://", "https://")

        results.append(
            GoogleBookSearchResult(
                google_books_id=item["id"],
                title=info.get("title", "Unknown"),
                author=", ".join(info.get("authors", ["Unknown"])),
                cover_url=cover_url or None,
                page_count=info.get("pageCount"),
                genre=", ".join(info.get("categories", [])) or None,
                description=info.get("description"),
                isbn=isbn,
            )
        )

    return results
