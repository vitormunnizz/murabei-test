import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)


@app.route("/", methods=["GET"])
def hello_world():
    return "Hello, World!"


# GET /api/v1/books - returns a list of all books
@app.route("/api/v1/books", methods=["GET"])
def list_books():
    page = request.args.get("page", default=1, type=int)

    # Supports limit or page_size for backward compatibility.
    limit = request.args.get("limit", type=int)
    if limit is None:
        limit = request.args.get("page_size", default=10, type=int)

    if page < 1:
        page = 1
    if limit < 1:
        limit = 10

    offset = (page - 1) * limit

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) FROM book;")
    total = cur.fetchone()[0]

    cur.execute(
        """
        SELECT id, title, author, author_bio
        FROM book
        ORDER BY id
        LIMIT ? OFFSET ?;
        """,
        (limit, offset),
    )
    rows = cur.fetchall()
    conn.close()

    items = [row_to_book_basic(r) for r in rows]
    return jsonify({"items": items, "total": total})


# GET /api/v1/books/author/<author> - returns a list of all books by the given author
@app.route("/api/v1/books/author/<author_slug>", methods=["GET"])
def books_by_author(author_slug):
    return jsonify(get_books_by_author_name(author_slug))


# GET /api/v1/books/subject/<subject_slug> - returns a list of all books by the given subject
@app.route("/api/v1/books/subjects", methods=["GET"])
def subjects_list():
    return jsonify(get_books_subjects())


# GET /api/v1/books/subjects/<subject_slug> - returns a list of books by the given subject
@app.route("/api/v1/books/subjects/<subject>", methods=["GET"])
def books_by_subject_slug(subject):
    return jsonify(get_books_by_subject_slug(subject))


# GET /api/v1/authors - returns a list of all authors
@app.route("/api/v1/authors", methods=["GET"])
def get_all_authors():
    return jsonify(get_authors())


# POST /api/v1/books - creates a new book
@app.route("/api/v1/books", methods=["POST"])
def create_book():
    book_data = request.get_json(force=True)

    title = (book_data.get("title") or "").strip()
    author = (book_data.get("author") or "").strip()
    biography = book_data.get("biography")

    if not title or not author:
        return jsonify({"error": "title and author are required"}), 400

    conn = get_connection()
    cur = conn.cursor()

    book_id = next_book_id(cur)

    cur.execute(
        """
        INSERT INTO book (id, title, author, author_bio)
        VALUES (?, ?, ?, ?);
        """,
        (book_id, title, author, biography),
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Book created successfully", "id": book_id}), 201


# Creates a database connection.
def get_connection():
    return sqlite3.connect(os.environ.get("DB_PATH", "db.sqlite"))


# Retrieves all authors from the database.
def get_authors():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM author;")
    authors = cur.fetchall()
    conn.close()

    return [
        {"id": a[0], "title": a[1], "slug": a[2], "biography": a[3]}
        for a in authors
    ]


# Returns books by author slug using legacy format.
def get_books_by_author_name(author_slug):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT * FROM book WHERE author_slug = ?;", (author_slug,))
    books = cur.fetchall()
    conn.close()

    return [row_to_book_legacy_full(b) for b in books]


# Returns all book subjects.
def get_books_subjects():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT subjects FROM book;")
    subjects = cur.fetchall()
    conn.close()
    return subjects


# Returns books filtered by subject slug.
def get_books_by_subject_slug(subject):
    conn = get_connection()
    cur = conn.cursor()

    query = """
    SELECT title, author, author_slug, author_bio, authors, publisher, synopsis
    FROM book
    WHERE subjects = ?
    """
    cur.execute(query, (subject,))
    books = cur.fetchall()
    conn.close()

    return [
        {
            "title": b[0],
            "author": b[1],
            "slug": b[2],
            "biography": b[3],
            "authors": b[4],
            "publisher": b[5],
            "synopsis": b[6],
        }
        for b in books
    ]


# Maps a basic book row to the API response format.
def row_to_book_basic(row):
    return {
        "id": row[0],
        "title": row[1],
        "author": row[2],
        "biography": row[3],
    }


# Maps legacy book rows to the original response format.
def row_to_book_legacy_full(row):
    return {
        "id": row[0],
        "title": row[1],
        "author": row[2],
        "biography": row[4],
        "authors": row[5],
        "publisher": row[12],
        "synopsis": row[21],
    }


# Returns the next available book id.
def next_book_id(cur):
    cur.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM book WHERE id IS NOT NULL;")
    return cur.fetchone()[0]


# --- Not present in the original file (kept at the end) ---


# Fixes records with NULL ids by assigning incremental values.
def fix_null_ids():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT COALESCE(MAX(id), 0) FROM book WHERE id IS NOT NULL;")
    max_id = cur.fetchone()[0] or 0

    cur.execute("SELECT rowid FROM book WHERE id IS NULL;")
    rows = cur.fetchall()

    for (rowid,) in rows:
        max_id += 1
        cur.execute("UPDATE book SET id = ? WHERE rowid = ?;", (max_id, rowid))

    conn.commit()
    conn.close()


# Fixes invalid ids on application startup.
fix_null_ids()


# Book deletion endpoint.
@app.route("/api/v1/books/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT id FROM book WHERE id = ?;", (book_id,))
    if cur.fetchone() is None:
        conn.close()
        return jsonify({"error": "Book not found"}), 404

    cur.execute("DELETE FROM book WHERE id = ?;", (book_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Book deleted successfully"}), 200


# Book search endpoint by title or author.
@app.route("/api/v1/books/search", methods=["GET"])
def search_books():
    field = (request.args.get("field") or "title").strip().lower()
    q = (request.args.get("q") or "").strip()

    if field not in ("title", "author"):
        return jsonify({"error": "field must be 'title' or 'author'"}), 400

    if not q:
        return jsonify({"items": [], "total": 0})

    like = f"%{q}%"

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(f"SELECT COUNT(*) FROM book WHERE {field} LIKE ?;", (like,))
    total = cur.fetchone()[0]

    cur.execute(
        f"""
        SELECT id, title, author, author_bio
        FROM book
        WHERE {field} LIKE ?
        ORDER BY id;
        """,
        (like,),
    )
    rows = cur.fetchall()
    conn.close()

    items = [row_to_book_basic(r) for r in rows]
    return jsonify({"items": items, "total": total})