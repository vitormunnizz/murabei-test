import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

# Creates a database connection
def get_connection():
    return sqlite3.connect(os.environ.get("DB_PATH", "db.sqlite"))


# Fixes records with NULL ids by assigning incremental values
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


# Returns the next available book id
def next_book_id(cur):
    cur.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM book WHERE id IS NOT NULL;")
    return cur.fetchone()[0]


# Maps a basic book row to the API response format
def row_to_book_basic(row):
    """
    Maps a row (id, title, author, author_bio) to the expected FE format.
    """
    return {
        "id": row[0],
        "title": row[1],
        "author": row[2],
        "biography": row[3],
    }


# Maps legacy full book rows to the original format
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


# Fixes invalid ids on app startup
fix_null_ids()


@app.route("/", methods=["GET"])
def hello_world():
    return "Hello, World!"


@app.route("/api/v1/books", methods=["GET"])
def list_books():
    page = request.args.get("page", default=1, type=int)

    # Backward compatibility: supports limit or page_size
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


@app.route("/api/v1/books", methods=["POST"])
def create_book():
    book_data = request.get_json(force=True)

    title = (book_data.get("title") or "").strip()
    author = (book_data.get("author") or "").strip()
    biography = book_data.get("biography")  # Can be None or string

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


# DELETE /api/v1/books/<id>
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

    # Total count
    cur.execute(f"SELECT COUNT(*) FROM book WHERE {field} LIKE ?;", (like,))
    total = cur.fetchone()[0]

    # Items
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


@app.route("/api/v1/books/author/<author_slug>", methods=["GET"])
def books_by_author(author_slug):
    return jsonify(get_books_by_author_name(author_slug))


@app.route("/api/v1/books/subjects", methods=["GET"])
def subjects_list():
    return jsonify(get_books_subjects())


@app.route("/api/v1/books/subjects/<subject>", methods=["GET"])
def books_by_subject_slug(subject):
    return jsonify(get_books_by_subject_slug(subject))


@app.route("/api/v1/authors", methods=["GET"])
def get_all_authors():
    return jsonify(get_authors())


# Retrieves all authors
def get_authors():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM author;")
    authors = cur.fetchall()
    conn.close()

    author_list = []
    for a in authors:
        author_list.append(
            {"id": a[0], "title": a[1], "slug": a[2], "biography": a[3]}
        )
    return author_list


# Returns books by author slug (legacy format)
def get_books_by_author_name(author_slug):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT * FROM book WHERE author_slug = ?;", (author_slug,))
    books = cur.fetchall()
    conn.close()

    # Keeps the original legacy format
    return [row_to_book_legacy_full(b) for b in books]


# Returns all book subjects
def get_books_subjects():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT subjects FROM book;")
    subjects = cur.fetchall()
    conn.close()
    return subjects


# Returns books filtered by subject slug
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

    book_list = []
    for b in books:
        book_list.append(
            {
                "title": b[0],
                "author": b[1],
                "slug": b[2],
                "biography": b[3],
                "authors": b[4],
                "publisher": b[5],
                "synopsis": b[6],
            }
        )
    return book_list