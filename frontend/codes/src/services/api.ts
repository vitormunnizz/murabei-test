function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  return process.env.NEXT_INTERNAL_URL || "http://localhost:3000";
}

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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const res = await fetch(url, init);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API error ${res.status}${text ? ` - ${text}` : ""}`);
  }

  // alguns endpoints (DELETE) podem não retornar body
  if (res.status === 204) return undefined as T;

  return (await res.json()) as T;
}

export async function listBooks(page = 1, limit = 10): Promise<BooksResponse> {
  return request<BooksResponse>(
    `/api/v1/books?page=${page}&limit=${limit}`,
    { cache: "no-store" }
  );
}

export async function createBook(
  book: CreateBookInput
): Promise<CreateBookResponse> {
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

export async function deleteBook(id: number): Promise<void> {
  await request<void>(`/api/v1/books/${id}`, {
    method: "DELETE",
  });
}

export async function searchBooks(
  field: "title" | "author",
  q: string
): Promise<BooksResponse> {
  return request<BooksResponse>(
    `/api/v1/books/search?field=${field}&q=${encodeURIComponent(q)}`,
    { cache: "no-store" }
  );
}
