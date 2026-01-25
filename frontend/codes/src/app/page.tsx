import Link from "next/link";
import { listBooks } from "@/services/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus } from "lucide-react";

import DeleteBookForm from "@/components/DeleteBookForm";
import PaginationControls from "@/components/PaginationControls";

type Props = {
  searchParams?: { page?: string; limit?: string };
};

export default async function Page({ searchParams }: Props) {
  const page = Math.max(1, Number(searchParams?.page ?? "1") || 1);
  const limit = Math.max(1, Number(searchParams?.limit ?? "10") || 10);

  const { items: books, total } = await listBooks(page, limit);

  const redirectTo = `/?page=${page}&limit=${limit}`;

  return (
    <>
      <header className="ml-10 flex gap-7">
        <Button
          asChild
          className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none"
        >
          <Link
            href={`/search/title?page=1&limit=${limit}`}
            className="flex items-center gap-2"
          >
            <Search size={18} />
            Search by title
          </Link>
        </Button>

        <Button
          asChild
          className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none"
        >
          <Link
            href={`/search/author?page=1&limit=${limit}`}
            className="flex items-center gap-2"
          >
            <Search size={18} />
            Search by author
          </Link>
        </Button>

        <Button
          asChild
          className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none"
        >
          <Link
            href={`/search/create?page=${page}&limit=${limit}`}
            className="flex items-center gap-2"
          >
            <Plus size={18} />
            Create book
          </Link>
        </Button>
      </header>

      <main>
        <Card>
          <CardContent className="mt-4">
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
                {books.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>
                    <TableCell className="text-right">
                      <DeleteBookForm id={x.id} redirectTo={redirectTo} />
                    </TableCell>
                  </TableRow>
                ))}

                {books.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center">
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
              basePath="/"
            />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
