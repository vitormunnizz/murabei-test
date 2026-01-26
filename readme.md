# Books Management Application

A simple full-stack application for managing books, demonstrating CRUD operations, search, pagination, and API integration using **Flask** and **Next.js**.

The project allows users to list, search, create, and delete books through a web interface backed by a REST API.

---

## ✨ Features

- List books with pagination
- Search books by title
- Search books by author
- Create new books
- Delete books with confirmation
- SQLite database
- Docker support (frontend + backend)
- Docker Compose setup available


## 🏗️ Project Structure

```text
.
├── _docker-compose
│   ├── docker-compose.yml
│   └── docker-up.bash
├── backend
│   ├── app.py
│   ├── db.sqlite
│   ├── requirements.txt
│   ├── Dockerfile
│   └── tests
│       └── test_api.py
├── frontend
│   ├── Dockerfile
│   ├── build.sh
│   └── codes
│       ├── package.json
│       ├── package-lock.json
│       └── src
│           ├── app
│           ├── components
│           └── services
└── readme.md
````

## 📸 Application Screenshots

### 📚 Books List with Pagination

Main page displaying the list of books, pagination controls, and delete actions.

![Books list with pagination](./screenshots/books-list.png)

---

### 🔎 Search by Title

Search interface to find books by part of the title.

![Search by title](./screenshots/search-by-title.png)

---

### 👤 Search by Author

Search interface to find books by part of the author name.

![Search by author](./screenshots/search-by-author.png)

---

### ➕ Create Book

Form used to create a new book entry.

![Create book](./screenshots/create-book.png)

## ⚙️ Backend (Flask API)

### Technologies

* Python
* Flask
* Flask-CORS
* SQLite

### Running the backend locally

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Linux / Mac
venv\Scripts\activate      # Windows

pip install -r requirements.txt
flask --app app run
```

API base URL:

```
http://localhost:5000
```

### Main API Endpoints

| Method | Endpoint                           | Description                                                 |
| ------ | ---------------------------------- | ----------------------------------------------------------- |
| GET    | `/api/v1/books`                    | List books with pagination (`page`, `limit` or `page_size`) |
| POST   | `/api/v1/books`                    | Create a new book                                           |
| DELETE | `/api/v1/books/<id>`               | Delete a book                                               |
| GET    | `/api/v1/books/search`             | Search books by title or author (`field`, `q`)              |
| GET    | `/api/v1/books/author/<slug>`      | List books by author slug (legacy format)                   |
| GET    | `/api/v1/books/subjects`           | List all subjects                                           |
| GET    | `/api/v1/books/subjects/<subject>` | List books by subject                                       |
| GET    | `/api/v1/authors`                  | List all authors                                            |

### Running backend tests

```bash
cd backend
pytest
```

Tests use a temporary copy of the SQLite database, so your original `db.sqlite` is not modified.

## 💻 Frontend (Next.js)

> The Next.js project is inside `frontend/codes`.

### Technologies

* Next.js (App Router)
* TypeScript
* Tailwind CSS
* Fetch API
* Server-side requests via `NEXT_INTERNAL_URL`

### Running the frontend locally

```bash
cd frontend/codes
npm install
npm run dev
```

Frontend URL:

```
http://localhost:3000
```

## 🐳 Docker

### Backend (Docker)

```bash
cd backend
docker build -t books-backend .
docker run -p 5000:5000 books-backend
```

### Frontend (Docker)

```bash
cd frontend
docker build -t books-frontend .
docker run -p 3000:3000 books-frontend
```

## 🧩 Docker Compose (optional)

A compose setup exists inside `_docker-compose/`.

```bash
cd _docker-compose
docker compose up --build
```