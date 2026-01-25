import Link from "next/link";
import { listBooks, deleteBook } from "@/services/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import { Search, Plus } from "lucide-react";
import { redirect } from "next/navigation";

type Props = {
  searchParams?: { page?: string; limit?: string };
};

export default async function Page({ searchParams }: Props) {
  const page = Number(searchParams?.page ?? "1");
  const limit = Number(searchParams?.limit ?? "10");

  const books = await listBooks(page, limit);

  async function onDelete(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    if (!id) return;
    await deleteBook(id);
    redirect(`/?page=${page}&limit=${limit}`);
  }

  const LAST_PAGE = 50;

  const prevPage = page - 1;
  const nextPage = page + 1;

  const isLastPage = books.length < limit;

  const prevHref =
    page === 1
      ? `/?page=${LAST_PAGE}&limit=${limit}`
      : `/?page=${prevPage}&limit=${limit}`;

  const nextHref =
    isLastPage
      ? `/?page=1&limit=${limit}`
      : `/?page=${nextPage}&limit=${limit}`;

  return (
    <>
      <header className="ml-10 flex gap-7">
        <Button
          asChild
          className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none"
        >
          <Link href="/search/title" className="flex items-center gap-2">
            <Search size={18} />
            Search by title
          </Link>
        </Button>

        <Button
          asChild
          className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none"
        >
          <Link href="/search/author" className="flex items-center gap-2">
            <Search size={18} />
            Search by author
          </Link>
        </Button>

        <Button
          asChild
          className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none"
        >
          <Link href="/search/create" className="flex items-center gap-2">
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
                {books.map((x: any) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>
                    <TableCell className="text-right">
                      <form action={onDelete}>
                        <input type="hidden" name="id" value={x.id} />
                        <Button variant="destructive" type="submit">
                          Delete
                        </Button>
                      </form>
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

            <div className="flex items-center justify-between mt-2">
              <div className="text-sm text-muted-foreground">
                Page {page}
              </div>

              <div className="flex gap-2">
                <Button asChild variant="secondary">
                  <Link href={prevHref}>Prev</Link>
                </Button>

                <Button asChild variant="secondary">
                  <Link href={nextHref}>Next</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
