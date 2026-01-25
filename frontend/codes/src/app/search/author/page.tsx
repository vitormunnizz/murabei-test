import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { searchBooks } from "@/services/api";

export default async function Page({
  searchParams,
}: {
  searchParams?: { author?: string };
}) {
  const authorQuery = (searchParams?.author ?? "").trim();

  const { items: results, total } = authorQuery
    ? await searchBooks("author", authorQuery)
    : { items: [], total: 0 };

  const redirectTo = `/search/author?author=${encodeURIComponent(authorQuery)}`;

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Search by author</h1>
        <Button asChild variant="secondary">
          <Link href="/">Back</Link>
        </Button>
      </header>

      <main>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search size={16} />
              Type part of the author and click search.
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <form method="GET" className="flex gap-2">
              <Input
                name="author"
                placeholder="E.g.: Robert, Andrew..."
                defaultValue={authorQuery}
              />
              <Button type="submit">Search</Button>
            </form>

            {authorQuery && (
              <div className="text-sm text-muted-foreground">
                Results for: <span className="font-medium">{authorQuery}</span>{" "}
                <span className="ml-2">({total})</span>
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

                {authorQuery && results.length === 0 && (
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
          </CardContent>
        </Card>
      </main>
    </>
  );
}
