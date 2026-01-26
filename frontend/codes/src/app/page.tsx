import Link from "next/link";
import { listBooks } from "@/services/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import DeleteBookForm from "@/components/DeleteBookForm";
import PaginationControls from "@/components/PaginationControls";
import { Search, Plus } from "lucide-react";


// Books list page with search, create, delete and pagination.
export default async function Page({ searchParams }: { searchParams?: { page?: string; limit?: string }; }) {

  // Reads pagination params from the URL with safe defaults.
  const page = Math.max(1, Number(searchParams?.page ?? "1") || 1);
  const limit = Math.max(1, Number(searchParams?.limit ?? "10") || 10);

  // Fetches the current page of books and total count.
  const { items: books, total } = await listBooks(page, limit);

  // Builds redirect URL to preserve pagination after delete.
  const redirectTo = `/?page=${page}&limit=${limit}`;

  return (
    <>
      <header className="ml-10 flex gap-7">

        {/* Action buttons for search by title */}
        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          {/* Navigate to title search page. */}
          <Link href={`/search/title?page=1&limit=${limit}`} className="flex items-center gap-2">
            <Search size={18} /> Search by title
          </Link>
        </Button>

        {/* Action buttons for search by author */}
        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          {/* Navigate to author search page. */}
          <Link href={`/search/author?page=1&limit=${limit}`} className="flex items-center gap-2">
            <Search size={18} /> Search by author
          </Link>
        </Button>

        {/* Action button for creation. */}
        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          {/* Navigate to create book page. */}
          <Link href={`/search/create?page=${page}&limit=${limit}`} className="flex items-center gap-2">
            <Plus size={18} /> Create book
          </Link>
        </Button>
      </header>

      <main>

        <Card>
          <CardContent className="mt-4">
            {/* Table displaying books list and actions. */}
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
                {/* Books list rows. */}
                {books.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>

                    {/* Delete book action. */}
                    <TableCell className="text-right">
                      <DeleteBookForm id={x.id} redirectTo={redirectTo} />
                    </TableCell>
                  </TableRow>
                ))}

                {/* Empty state when no books are returned. */}
                {books.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center">
                      No books found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* Pagination controls. */}
            <PaginationControls page={page} limit={limit} total={total} basePath="/" />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
