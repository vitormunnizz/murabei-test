import os
import shutil
import importlib.util
from pathlib import Path

import pytest


def load_app_module(app_py_path: Path):
    """
    Imports the app.py module using its absolute path (does not rely on PYTHONPATH/workdir).
    """
    spec = importlib.util.spec_from_file_location("app_module", str(app_py_path))
    module = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(module)
    return module


@pytest.fixture()
def client(tmp_path, monkeypatch):
    """
    Each test uses a copy of db.sqlite in a temporary path,
    so it doesn't affect your real database.
    """
    # backend/tests/test_api.py -> backend/
    backend_dir = Path(__file__).resolve().parents[1]
    src_db = backend_dir / "db.sqlite"
    test_db = tmp_path / "test.sqlite"

    shutil.copy(src_db, test_db)

    # Makes the app use this temporary DB (depends on get_connection reading DB_PATH)
    monkeypatch.setenv("DB_PATH", str(test_db))

    # Loads app.py from its path
    app_py = backend_dir / "app.py"
    app_module = load_app_module(app_py)

    return app_module.app.test_client()


def test_list_books_returns_items_and_total(client):
    # Basic list endpoint should return items and total
    res = client.get("/api/v1/books?page=1&limit=10")
    assert res.status_code == 200

    data = res.get_json()
    assert "items" in data
    assert "total" in data
    assert isinstance(data["items"], list)
    assert isinstance(data["total"], int)
    assert len(data["items"]) <= 10
    assert data["total"] >= len(data["items"])


def test_list_books_pagination_changes_items(client):
    # Pagination should return different items across pages
    r1 = client.get("/api/v1/books?page=1&limit=5").get_json()["items"]
    r2 = client.get("/api/v1/books?page=2&limit=5").get_json()["items"]

    ids1 = [x["id"] for x in r1]
    ids2 = [x["id"] for x in r2]

    assert ids1 != ids2


def test_create_book_generates_id_and_can_be_found(client):
    # Creating a book should return a generated id and be searchable
    payload = {
        "title": "My Pytest Test Book",
        "author": "Pytest Author",
        "biography": "test bio",
    }

    create = client.post("/api/v1/books", json=payload)
    assert create.status_code == 201

    created = create.get_json()
    assert "id" in created
    assert isinstance(created["id"], int)

    q = client.get(
        "/api/v1/books/search?field=title&q=My%20Pytest%20Test"
    ).get_json()

    assert q["total"] >= 1
    assert any(b["id"] == created["id"] for b in q["items"])


def test_delete_book_removes_item(client):
    # Deleting a book should remove it and return 404 if deleted again
    payload = {"title": "Delete Now", "author": "Author X", "biography": None}
    create = client.post("/api/v1/books", json=payload).get_json()
    book_id = create["id"]

    d = client.delete(f"/api/v1/books/{book_id}")
    assert d.status_code == 200

    d2 = client.delete(f"/api/v1/books/{book_id}")
    assert d2.status_code == 404


def test_search_invalid_field_returns_400(client):
    # Invalid search field should return 400
    res = client.get("/api/v1/books/search?field=publisher&q=abc")
    assert res.status_code == 400