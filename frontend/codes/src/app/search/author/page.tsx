import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  searchParams?: { title?: string };
}) {
  const titleQuery = (searchParams?.title ?? "").trim();
  const titleQueryLower = titleQuery.toLowerCase();

  const results = titleQuery
    ? BOOKS.filter((x) =>
        x.title.toLowerCase().includes(titleQueryLower)
      )
    : [];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Buscar por título</h1>
        <Button asChild variant="secondary">
          <Link href="/">Voltar</Link>
        </Button>
      </header>

      <main>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search size={16} />
              Digite parte do título e clique em buscar.
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <form method="GET" className="flex gap-2">
              <Input
                name="title"
                placeholder="Ex: clean, refactoring..."
                defaultValue={titleQuery}
              />
              <Button type="submit">Buscar</Button>
            </form>

            {titleQuery && (
              <div className="text-sm text-muted-foreground">
                Resultado para:{" "}
                <span className="font-medium">{titleQuery}</span>
              </div>
            )}

            <Table>
              <TableHeader>
                <TableRow className="font-medium">
                  <TableHead>ID</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Autor</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {results.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>{x.id}</TableCell>
                    <TableCell>{x.title}</TableCell>
                    <TableCell>{x.author}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-3">
                        <Button asChild size="sm" variant="secondary">
                          <Link href={`/books/${x.id}`}>Detalhes</Link>
                        </Button>

                        <Button asChild size="sm" variant="destructive">
                          <Link href={`/delete/${x.id}`}>Deletar</Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {titleQuery && results.length === 0 && (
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
      </main>
    </div>
  );
}
