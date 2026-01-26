import Link from "next/link";
import { redirect } from "next/navigation";
import { createBook } from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Create book page with a server action.
export default async function Page({ searchParams }: {searchParams?: { page?: string; limit?: string }; }) {
  
  // Reads pagination params to preserve state when returning to the list.
  const page = Math.max(1, Number(searchParams?.page ?? "1") || 1);
  const limit = Math.max(1, Number(searchParams?.limit ?? "10") || 10);

  // Server action to create a new book from the form submission.
  async function onCreate(formData: FormData) {
    "use server";

    // Reads and normalizes form fields.
    const title = String(formData.get("title") ?? "").trim();
    const author = String(formData.get("author") ?? "").trim();
    const biography = String(formData.get("biography") ?? "").trim();

    // Basic validation to avoid sending empty payloads.
    if (!title || !author) return;

    // Creates the book via API.
    await createBook({ title, author, biography });

    // Redirects back to the current paginated list.
    redirect(`/?page=${page}&limit=${limit}`);
  }

  return (
    <>
      {/* Page with title and back navigation. */}
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Create book</h1>
        <Button asChild variant="secondary">
          <Link href={`/?page=${page}&limit=${limit}`}>Back</Link>
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>New book</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Form posts to the server action. */}
          <form action={onCreate} className="space-y-4">
            {/* Title field. */}
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input name="title" placeholder="e.g. Clean Code" />
            </div>

            {/* Author field. */}
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Author</Label>
              <Input name="author" placeholder="e.g. Robert C. Martin" />
            </div>

            {/* Optional biography field. */}
            <div className="grid gap-2">
              <Label className="text-sm font-medium">Biography</Label>
              <Input name="biography" placeholder="Short author biography (optional)"/>
            </div>

            {/* Submit action. */}
            <Button type="submit">Create</Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
