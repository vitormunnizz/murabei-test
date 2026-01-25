const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_APP_API_URL;

export type Book = {
  id: number;
  title: string;
  author: string;
  biography?: string;
};

export type BooksResponse = { items: Book[]; total: number };

export async function listBooks(page = 1, limit = 10): Promise<BooksResponse> {
  const res = await fetch(`${API_BASE}/api/v1/books?page=${page}&limit=${limit}`, {
    cache: "no-store",
  });

  if (!res.ok) throw new Error("Failed to fetch books");

  const data = await res.json();

  // Backend antigo: retorna Book[]
  if (Array.isArray(data)) {
    return { items: data as Book[], total: data.length };
  }

  // Backend novo: retorna { items, total }
  if (data && Array.isArray(data.items) && typeof data.total === "number") {
    return data as BooksResponse;
  }

  throw new Error("Unexpected response format from /api/v1/books");
}

export async function createBook(book: {
  title: string;
  author: string;
  biography?: string;
}) {
  const response = await fetch(`${API_BASE}/api/v1/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: book.title,
      author: book.author,
      author_slug: book.author.toLowerCase().replace(/\s+/g, "-"),
      author_bio: book.biography ?? "",
      authors: book.author,
      publisher: "",
      synopsis: "",
    }),
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  return response.json();
}

export async function deleteBook(id: number) {

  const response = await fetch(`${API_BASE}/api/v1/books/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error(`API error ${response.status}`);
}