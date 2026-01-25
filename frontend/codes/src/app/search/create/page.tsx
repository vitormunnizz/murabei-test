import Link from "next/link";
import { redirect } from "next/navigation";
import { createBook } from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function Page() {
  async function onCreate(formData: FormData) {
    "use server";

    const title = String(formData.get("title") ?? "").trim();
    const author = String(formData.get("author") ?? "").trim();
    const biography = String(formData.get("biography") ?? "").trim();

    if (!title || !author) {
      return;
    }

    await createBook({ title, author, biography });

    redirect("/");
  }

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Create book</h1>

        <Button asChild variant="secondary">
          <Link href="/">Back</Link>
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>New book</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <form action={onCreate} className="space-y-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input name="title" placeholder="e.g. Clean Code" />
            </div>

            <div className="grid gap-2">
              <Label className="text-sm font-medium">Author</Label>
              <Input name="author" placeholder="e.g. Robert C. Martin" />
            </div>

            <div className="grid gap-2">
              <Label className="text-sm font-medium">Biography</Label>
              <Input name="biography" placeholder="Short author biography (optional)" />
            </div>

            <Button type="submit">Create</Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
