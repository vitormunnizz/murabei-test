import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function CreateBookPage({
  searchParams,
}: {
  searchParams?: { success?: string; error?: string };
}) {
  const success = searchParams?.success === "1";
  const error = searchParams?.error ? decodeURIComponent(searchParams.error) : "";

  async function createBookMock(formData: FormData) {
    "use server";

    const title = String(formData.get("title") ?? "").trim();
    const author = String(formData.get("author") ?? "").trim();
    const authorSlug = String(formData.get("author_slug") ?? "").trim();

    if (!title || !author || !authorSlug) {
      redirect(`/create?error=${encodeURIComponent("Title, Author and Author Slug are required.")}`);
    }

    // ✅ Sem backend por enquanto: simula sucesso
    redirect("/create?success=1");
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Create book</h1>

        <Button asChild variant="secondary">
          <Link href="/">Back</Link>
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>New book</CardTitle>
          <CardDescription>Fill the fields below and click “Create”.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {success && (
            <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm">
              Book created successfully (mock).
            </div>
          )}

          {error && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">
              {error}
            </div>
          )}

          <form action={createBookMock} className="space-y-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Title</label>
              <Input name="title" placeholder="e.g. Clean Code" />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Author</label>
              <Input name="author" placeholder="e.g. Robert C. Martin" />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Author Slug</label>
              <Input name="author_slug" placeholder="e.g. robert-c-martin" />
              <p className="text-xs text-muted-foreground">
                Slug is the URL-friendly version of the author name.
              </p>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Author Bio</label>
              <Input name="author_bio" placeholder="Short author biography (optional for now)" />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Authors (raw string)</label>
              <Input name="authors" placeholder="Optional field (for backend later)" />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Publisher</label>
              <Input name="publisher" placeholder="Optional field (for backend later)" />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Synopsis</label>
              <Input name="synopsis" placeholder="Optional field (for backend later)" />
            </div>

            <div className="flex gap-2">
              <Button type="submit">Create</Button>
              <Button asChild type="button" variant="secondary">
                <Link href="/">Cancel</Link>
              </Button>
            </div>
          </form>

          <p className="text-xs text-muted-foreground">
            This is a mock create page (no backend yet). Next step: replace the mock server action with an API call.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
