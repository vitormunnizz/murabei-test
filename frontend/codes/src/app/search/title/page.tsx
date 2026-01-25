import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listBooks } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search } from "lucide-react";

import DeleteBookForm from "@/components/DeleteBookForm";
import PaginationControls from "@/components/PaginationControls";

export default async function Page({
  searchParams,
}: {
  searchParams?: { title?: string; page?: string; limit?: string };
}) {
  const titleQuery = (searchParams?.title ?? "").trim();
  const titleQueryLower = titleQuery.toLowerCase();

  const page = Math.max(1, Number(searchParams?.page ?? "1") || 1);
  const limit = Math.max(1, Number(searchParams?.limit ?? "10") || 10);

  const { items: books, total } = await listBooks(page, limit);

  const results = titleQuery
    ? books.filter((x) => x.title.toLowerCase().includes(titleQueryLower))
    : [];

  const redirectTo = `/search/title?title=${encodeURIComponent(
    titleQuery
  )}&page=${page}&limit=${limit}`;

  const basePath = `/search/title?title=${encodeURIComponent(titleQuery)}`;

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Search by title</h1>
        <Button asChild variant="secondary">
          <Link href={`/?page=${page}&limit=${limit}`}>Back</Link>
        </Button>
      </header>

      <main>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search size={16} />
              Type part of the title and click search.
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <form method="GET" className="flex gap-2">
              <Input
                name="title"
                placeholder="E.g.: clean, refactoring..."
                defaultValue={titleQuery}
              />
              <input type="hidden" name="page" value="1" />
              <input type="hidden" name="limit" value={String(limit)} />
              <Button type="submit">Search</Button>
            </form>

            {titleQuery && (
              <div className="text-sm text-muted-foreground">
                Results for: <span className="font-medium">{titleQuery}</span>
              </div>
            )}

            <Table>
              <TableHeader>
                <TableRow className="font-medium">
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {results.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>
                    <TableCell className="text-right">
                      <DeleteBookForm id={x.id} redirectTo={redirectTo} />
                    </TableCell>
                  </TableRow>
                ))}

                {titleQuery && results.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No books found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            <PaginationControls
              page={page}
              limit={limit}
              total={total}
              basePath={basePath}
            />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
