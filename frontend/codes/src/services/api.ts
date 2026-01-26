const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_APP_API_URL ??
  "http://localhost:5000";

export type Book = {
  id: number;
  title: string;
  author: string;
  biography?: string | null;
};

export type BooksResponse = {
  items: Book[];
  total: number;
};

export type CreateBookInput = {
  title: string;
  author: string;
  biography?: string;
};

export type CreateBookResponse = {
  message: string;
  id: number;
};

export async function listBooks(page = 1, limit = 10): Promise<BooksResponse> {
  const res = await fetch(
    `${API_BASE}/api/v1/books?page=${page}&limit=${limit}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to fetch books");
  return res.json();
}

export async function createBook(
  book: CreateBookInput
): Promise<CreateBookResponse> {
  const response = await fetch(`${API_BASE}/api/v1/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: book.title,
      author: book.author,
      biography: book.biography ?? null,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  return response.json();
}

export async function deleteBook(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/api/v1/books/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error(`API error ${response.status}`);
}

export async function searchBooks(
  field: "title" | "author",
  q: string
): Promise<BooksResponse> {
  const res = await fetch(
    `${API_BASE}/api/v1/books/search?field=${field}&q=${encodeURIComponent(q)}`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to search books");

  return res.json();
}