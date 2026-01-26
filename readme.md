# Books Management Application

A simple full-stack application for managing books, designed primarily for testing, learning, and demonstration purposes. The project showcases a complete CRUD workflow, search, pagination, automated tests, and containerized deployment using Flask, Next.js, and Docker. The application allows users to list, search, create, and delete books through a web interface backed by a RESTful API.

## 🌐 Live Demo (Testing Environment)

The system is publicly available for **testing and evaluation** at:

👉 **[http://164.90.141.162:3000](http://164.90.141.162:3000)**

## ☁️ Deployment Details

The application is deployed on **DigitalOcean** using a lightweight virtual machine (Droplet), suitable for testing and proof-of-concept workloads.

**Infrastructure:**

* Provider: **DigitalOcean**
* Machine Type: Droplet
* RAM: **512 MB**
* CPU: **1 vCPU**
* Disk: **10 GB SSD**
* Network Transfer: **500 GB / month**
* Operating System: Linux
* Deployment: **Docker & Docker Compose**

This setup demonstrates that the application can run reliably even on **minimal cloud resources**, making it cost-effective and easy to scale if needed.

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

<img width="1772" height="743" alt="home" src="https://github.com/user-attachments/assets/a2632467-d1df-48bd-9837-bfae654e2f43" />

---

### 🔎 Search by Title

Search interface to find books by part of the title.

<img width="1772" height="743" alt="home" src="https://github.com/user-attachments/assets/6aa1d56b-5203-4f84-a507-1cafa9a4d83a" />

---

### 👤 Search by Author

Search interface to find books by part of the author name.

<img width="1765" height="917" alt="author" src="https://github.com/user-attachments/assets/2dbb77cb-ed7e-4556-ac50-26fa98a768ca" />

---

### ➕ Create Book

Form used to create a new book entry.

<img width="1769" height="456" alt="create" src="https://github.com/user-attachments/assets/e2e06af3-a84f-4e37-b810-c124fa056ff4" />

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

### Running with Docker Compose (recommended)

The project is primarily designed to run using **Docker Compose**, which starts both backend and frontend services together.

```bash
cd _docker-compose
docker compose up --build
````

After startup:

* Frontend: `http://localhost:3000`
* Backend API: `http://localhost:5000`

---

### Running services individually (optional)

The backend and frontend can also be built and run separately if needed.

#### Backend (Docker)

```bash
cd backend
docker build -t books-backend .
docker run -p 5000:5000 books-backend
```

#### Frontend (Docker)

```bash
cd frontend
docker build -t books-frontend .
docker run -p 3000:3000 books-frontend
```

