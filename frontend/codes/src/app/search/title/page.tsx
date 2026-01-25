import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import { Search } from "lucide-react";
import DeleteBookForm from "@/components/DeleteBookForm";
import { searchBooks } from "@/services/api";

export default async function Page({
  searchParams,
}: {
  searchParams?: { title?: string; page?: string; limit?: string };
}) {
  const titleQuery = (searchParams?.title ?? "").trim();

  const { items: results, total } = titleQuery
    ? await searchBooks("title", titleQuery)
    : { items: [], total: 0 };

  // se você quer manter redirect pós-delete com a busca
  const redirectTo = `/search/title?title=${encodeURIComponent(titleQuery)}`;

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Search by title</h1>
        <Button asChild variant="secondary">
          <Link href="/">Back</Link>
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
              <Button type="submit">Search</Button>
            </form>

            {titleQuery && (
              <div className="text-sm text-muted-foreground">
                Results for: <span className="font-medium">{titleQuery}</span>{" "}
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

                {titleQuery && results.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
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
