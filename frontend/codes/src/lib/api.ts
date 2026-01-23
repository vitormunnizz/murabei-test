export type Book = {
  id: number;
  title: string;
  author: string;
  biography?: string;
  authors?: string;
  publisher?: string;
  synopsis?: string;
};

export type Author = {
  id: number;
  title: string;
  slug: string;
  biography?: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:5000";

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return (await res.json()) as T;
}

export async function listBooks(params?: { page?: number; page_size?: number }) {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.page_size) q.set("page_size", String(params.page_size));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return apiFetch<Book[]>(`/api/v1/books${suffix}`);
}

export async function listAuthors() {
  return apiFetch<Author[]>(`/api/v1/authors`);
}

export async function listBooksByAuthorSlug(authorSlug: string) {
  return apiFetch<Book[]>(`/api/v1/books/author/${encodeURIComponent(authorSlug)}`);
}
