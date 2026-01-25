import { deleteBook } from "@/services/api";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export default function DeleteBookForm({
  id,
  redirectTo,
}: {
  id: number;
  redirectTo: string;
}) {
  async function onDelete(formData: FormData) {
    "use server";
    const bookId = Number(formData.get("id"));
    if (!bookId) return;
    await deleteBook(bookId);
    redirect(redirectTo);
  }

  return (
    <form action={onDelete}>
      <input type="hidden" name="id" value={id} />
      <Button variant="destructive" type="submit">
        Delete
      </Button>
    </form>
  );
}