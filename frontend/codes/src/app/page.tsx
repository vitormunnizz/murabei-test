import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus } from "lucide-react"

// ✅ Server Component (sem "use client")

type Book = {
  id: number;
  title: string;
  author: string;
  biography?: string;
};

const BOOKS: Book[] = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", biography: "Práticas de código limpo." },
  { id: 2, title: "The Pragmatic Programmer", author: "Andrew Hunt", biography: "Mentalidade pragmática." },
  { id: 3, title: "Design Patterns", author: "Erich Gamma", biography: "Padrões clássicos de projeto." },
  { id: 4, title: "Refactoring", author: "Martin Fowler", biography: "Refatoração com segurança." },
];

export default async function Page() {

  return (
    <div>

      <header className="ml-10 flex gap-7">
        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          <Link href="/search/title" className="flex items-center gap-2">
            <Search size={18} />
            Buscar por título
          </Link>
        </Button>

        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          <Link href="/search/author" className="flex items-center gap-2">
            <Search size={18} />
            Buscar por autor
          </Link>
        </Button>

        <Button asChild className="bg-red-600 hover:bg-blue-700 rounded-t-lg rounded-b-none">
          <Link href="/search/create" className="flex items-center gap-2">
            <Plus size={18} />
            Criar livro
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
                  <TableHead>Título</TableHead>
                  <TableHead>Autor</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {BOOKS.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-3">
                        <Button variant="secondary" className="text-xs">
                          <Link href={`/books/${x.id}`}>Detalhes</Link>
                        </Button>

                        <Button variant="destructive" className="text-xs">
                          <Link href={`/delete/${x.id}`}>Deletar</Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {BOOKS.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center">
                      Nenhum livro cadastrado.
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
