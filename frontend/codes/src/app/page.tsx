import Link from "next/link";
import { deleteBook, listBooks } from "@/services/api";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus } from "lucide-react";



export default async function Page() {
  const books = await listBooks();

  async function onDelete(formData: FormData) {
    "use server";

    const id = Number(formData.get("id"));
    if (!id) return;

    await deleteBook(id);
    redirect("/");
  }


  return (
    <div>
      <header className="ml-10 flex gap-7">
        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          <Link href="/search/title" className="flex items-center gap-2">
            <Search size={18} />
            Search by title
          </Link>
        </Button>

        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          <Link href="/search/author" className="flex items-center gap-2">
            <Search size={18} />
            Search by author
          </Link>
        </Button>

        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          <Link href="/search/create" className="flex items-center gap-2">
            <Plus size={18} />
            Create book
          </Link>
        </Button>
      </header>

      <main>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="font-medium">
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {books.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>
                    <TableCell className="text-right">
                      <form action={onDelete}>
                        <input type="hidden" name="id" value={x.id} />
                        <Button size="sm" variant="destructive" type="submit">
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
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
