// Base URL resolver if it runs on server or client.
function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  return process.env.NEXT_INTERNAL_URL || "http://localhost:3000";
}

// Book type if it matches the API response.
export type Book = {
  id: number;
  title: string;
  author: string;
  biography?: string | null;
};

// Books response type if it returns items and total.
export type BooksResponse = {
  items: Book[];
  total: number;
};

// Create book input type if it sends title, author, and biography.
export type CreateBookInput = {
  title: string;
  author: string;
  biography?: string;
};

// Create book response type if it returns message and id.
export type CreateBookResponse = {
  message: string;
  id: number;
};

// Request helper if it fetches JSON and throws on API errors.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const res = await fetch(url, init);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API error ${res.status}${text ? ` - ${text}` : ""}`);
  }

  if (res.status === 204) return undefined as T;

  return (await res.json()) as T;
}

// Book list request if it returns items and total.
export async function listBooks(page = 1, limit = 10): Promise<BooksResponse> {
  return request<BooksResponse>(`/api/v1/books?page=${page}&limit=${limit}`, {
    cache: "no-store",
  });
}

// Book creation request if it returns a created id.
export async function createBook(book: CreateBookInput): Promise<CreateBookResponse> {
  return request<CreateBookResponse>(`/api/v1/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: book.title,
      author: book.author,
      biography: book.biography ?? null,
    }),
  });
}

// Book deletion request if it deletes by id.
export async function deleteBook(id: number): Promise<void> {
  await request<void>(`/api/v1/books/${id}`, {
    method: "DELETE",
  });
}

// Book search request if it filters by title or author.
export async function searchBooks( field: "title" | "author", q: string): Promise<BooksResponse> {
  return request<BooksResponse>(
    `/api/v1/books/search?field=${field}&q=${encodeURIComponent(q)}`,
    { cache: "no-store" }
  );
}
