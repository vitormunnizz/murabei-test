import json
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


# =========================
# Utils
# =========================

def get_connection():
    return sqlite3.connect("db.sqlite")


def fix_null_ids():
    conn = get_connection()
    cur = conn.cursor()

    # pega o maior id existente (ignorando NULL)
    cur.execute("SELECT COALESCE(MAX(id), 0) FROM book WHERE id IS NOT NULL;")
    max_id = cur.fetchone()[0] or 0

    # encontra registros com id NULL e atribui ids novos sequenciais
    cur.execute("SELECT rowid FROM book WHERE id IS NULL;")
    rows = cur.fetchall()

    for (rowid,) in rows:
        max_id += 1
        cur.execute("UPDATE book SET id = ? WHERE rowid = ?;", (max_id, rowid))

    conn.commit()
    conn.close()


def next_book_id(cur):
    cur.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM book WHERE id IS NOT NULL;")
    return cur.fetchone()[0]


# Corrige ids ao subir o app
fix_null_ids()


# =========================
# Health
# =========================

@app.route("/", methods=["GET"])
def hello_world():
    return "Hello, World!"


# =========================
# Books
# =========================

# GET /api/v1/books?page=1&limit=10  (aceita também page_size)
@app.route("/api/v1/books", methods=["GET"])
def list_books():
    page = request.args.get("page", default=1, type=int)

    # retrocompat: aceita limit OU page_size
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

    # total sem LIMIT
    cur.execute("SELECT COUNT(*) FROM book;")
    total = cur.fetchone()[0]

    # página atual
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

    items = [
        {"id": r[0], "title": r[1], "author": r[2], "biography": r[3]}
        for r in rows
    ]

    return jsonify({"items": items, "total": total})


# POST /api/v1/books
# Payload esperado do seu front atual:
# { "title": "...", "author": "...", "biography": "..." }
@app.route("/api/v1/books", methods=["POST"])
def create_book():
    book_data = request.get_json(force=True)

    title = (book_data.get("title") or "").strip()
    author = (book_data.get("author") or "").strip()
    biography = book_data.get("biography")  # pode ser None/string

    if not title or not author:
        return jsonify({"error": "title and author are required"}), 400

    conn = get_connection()
    cur = conn.cursor()

    # gera id manualmente (porque a tabela não autoincrementa)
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


# =========================
# Legacy endpoints (mantidos do seu código, mas corrigidos onde tinha bug de nome)
# =========================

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


# =========================
# Legacy helpers (reaproveitados)
# =========================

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


def get_books_by_author_name(author_slug):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT * FROM book WHERE author_slug = ?;", (author_slug,))
    books = cur.fetchall()
    conn.close()

    book_list = []
    for b in books:
        book_list.append(
            {
                "id": b[0],
                "title": b[1],
                "author": b[2],
                "biography": b[4],
                "authors": b[5],
                "publisher": b[12],
                "synopsis": b[21],
            }
        )
    return book_list


def get_books_subjects():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT subjects FROM book;")
    subjects = cur.fetchall()
    conn.close()
    return subjects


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

@app.route("/api/v1/books/search", methods=["GET"])
def search_books():
    field = (request.args.get("field") or "title").strip().lower()
    q = (request.args.get("q") or "").strip()

    if field not in ("title", "author"):
        return jsonify({"error": "field must be 'title' or 'author'"}), 400

    # se query vazia, retorna vazio (pra não listar tudo)
    if not q:
        return jsonify({"items": [], "total": 0})

    like = f"%{q}%"

    conn = get_connection()
    cur = conn.cursor()

    # total
    cur.execute(f"SELECT COUNT(*) FROM book WHERE {field} LIKE ?;", (like,))
    total = cur.fetchone()[0]

    # items (todos)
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

    items = [
        {"id": r[0], "title": r[1], "author": r[2], "biography": r[3]}
        for r in rows
    ]

    return jsonify({"items": items, "total": total})