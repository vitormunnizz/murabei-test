import os
import shutil
import importlib.util
from pathlib import Path
import pytest

# Loads app.py using an absolute path.
def load_app_module(app_py_path: Path):
    spec = importlib.util.spec_from_file_location("app_module", str(app_py_path))
    module = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(module)
    return module

# Creates a Flask test client with a temporary database.
@pytest.fixture()
def client(tmp_path, monkeypatch):
    backend_dir = Path(__file__).resolve().parents[1]
    src_db = backend_dir / "db.sqlite"
    test_db = tmp_path / "test.sqlite"
    shutil.copy(src_db, test_db)
    monkeypatch.setenv("DB_PATH", str(test_db))
    app_py = backend_dir / "app.py"
    app_module = load_app_module(app_py)
    return app_module.app.test_client()

# Book list test if it returns items and total.
def test_list_books_returns_items_and_total(client):
    res = client.get("/api/v1/books?page=1&limit=10")
    assert res.status_code == 200
    data = res.get_json()
    assert "items" in data
    assert "total" in data
    assert len(data["items"]) <= 10
    assert data["total"] >= len(data["items"])

# Pagination test if different pages return different items.
def test_list_books_pagination_changes_items(client):
    r1 = client.get("/api/v1/books?page=1&limit=5").get_json()["items"]
    r2 = client.get("/api/v1/books?page=2&limit=5").get_json()["items"]
    assert [x["id"] for x in r1] != [x["id"] for x in r2]

# Book creation test if it generates an id and can be found.
def test_create_book_generates_id_and_can_be_found(client):
    payload = {
        "title": "My Pytest Test Book",
        "author": "Pytest Author",
        "biography": "test bio",
    }
    res = client.post("/api/v1/books", json=payload)
    assert res.status_code == 201
    book_id = res.get_json()["id"]
    q = client.get("/api/v1/books/search?field=title&q=My%20Pytest%20Test").get_json()
    assert any(b["id"] == book_id for b in q["items"])

# Book deletion test if it removes the item.
def test_delete_book_removes_item(client):
    payload = {"title": "Delete Now", "author": "Author X", "biography": None}
    book_id = client.post("/api/v1/books", json=payload).get_json()["id"]
    assert client.delete(f"/api/v1/books/{book_id}").status_code == 200
    assert client.delete(f"/api/v1/books/{book_id}").status_code == 404


# Invalid search test if it fails to return 400.
def test_search_invalid_field_returns_400(client):
    res = client.get("/api/v1/books/search?field=publisher&q=abc")
    assert res.status_code == 400