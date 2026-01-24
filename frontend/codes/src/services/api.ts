export type Book = {
  id: number;
  title: string;
  author: string;
  biography?: string;
};

const API_BASE = process.env.NEXT_APP_API_URL;

export async function listBooks(): Promise<Book[]> {
  const response = await fetch(`${API_BASE}/api/v1/books`);

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  return response.json();
}
