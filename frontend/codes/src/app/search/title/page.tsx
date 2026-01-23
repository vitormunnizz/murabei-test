import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search } from "lucide-react";

type Book = {
  id: number;
  title: string;
  author: string;
};

const BOOKS: Book[] = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin" },
  { id: 2, title: "The Pragmatic Programmer", author: "Andrew Hunt" },
  { id: 3, title: "Design Patterns", author: "Erich Gamma" },
  { id: 4, title: "Refactoring", author: "Martin Fowler" },
];

export default async function Page({
  searchParams,
}: {
  searchParams?: { q?: string };
}) {
  const q = (searchParams?.q ?? "").trim();
  const qLower = q.toLowerCase();

  const results = q
    ? BOOKS.filter((b) => b.title.toLowerCase().includes(qLower))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Buscar por título</h1>
          <p className="text-sm text-muted-foreground">Sem backend por enquanto (mock + querystring).</p>
        </div>

        <Button asChild variant="secondary">
          <Link href="/">Voltar</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search size={18} /> Pesquisa
          </CardTitle>
          <CardDescription>Digite parte do título e clique em buscar.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form method="GET" className="flex gap-2">
            <Input
              name="q"
              placeholder="Ex: clean, refactoring..."
              defaultValue={q}
            />
            <Button type="submit">Buscar</Button>
          </form>

          {q && (
            <div className="text-sm text-muted-foreground">
              Resultado para: <span className="font-medium">{q}</span>
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">ID</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Autor</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {results.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="text-muted-foreground">{b.id}</TableCell>
                  <TableCell className="font-medium">{b.title}</TableCell>
                  <TableCell>{b.author}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/books/${b.id}`}>Detalhes</Link>
                      </Button>

                      <Button asChild size="sm" variant="destructive">
                        <Link href={`/delete/${b.id}`}>Deletar</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {!q && (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
                    Digite algo para buscar.
                  </TableCell>
                </TableRow>
              )}

              {q && results.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
                    Nenhum livro encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}