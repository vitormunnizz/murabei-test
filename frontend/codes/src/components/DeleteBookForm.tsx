"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { deleteBook } from "@/services/api";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

type Props = { id: number; redirectTo: string; };

// Delete book form.
export default function DeleteBookForm({ id, redirectTo }: Props) {
  
  // Uses Next.js router for navigation and data refresh.
  const router = useRouter();

  // Manages transition state during async delete action.
  const [isPending, startTransition] = useTransition();

  // Deletes the book and redirects back to the list.
  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteBook(id);
        router.push(redirectTo);
        router.refresh();
      } catch (e) {
        // Handles API errors.
        console.error(e);
        alert("Error while deleting. Please try again.");
      }
    });
  }

  return (
    // Trigger button that opens the confirmation dialog.
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={isPending}>Delete</Button>
      </AlertDialogTrigger>

      {/* Dialog content displayed after trigger. */}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
          <AlertDialogDescription>Are you sure you want to delete this book?</AlertDialogDescription>
        </AlertDialogHeader>

        {/* Dialog footer with cancel and confirm actions. */}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={isPending} className="bg-red-600 hover:bg-red-700">
            {isPending ? "Deleting..." : "Yes, delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}