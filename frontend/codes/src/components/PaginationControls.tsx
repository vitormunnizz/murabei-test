import Link from "next/link";
import { Button } from "@/components/ui/button";

// Pagination controls component with previous and next navigation.
export default function PaginationControls({page, limit, total, basePath,}: {page: number; limit: number; total: number; basePath: string;}) {
  
  // Calculates the last available page.
  const lastPage = Math.max(1, Math.ceil(total / limit));

  // Computes previous and next pages.
  const prevPage = page <= 1 ? lastPage : page - 1;
  const nextPage = page >= lastPage ? 1 : page + 1;

  // Determines the correct URL separator.
  const sep = basePath.includes("?") ? "&" : "?";

  // Builds navigation URLs with pagination params.
  const prevHref = `${basePath}${sep}page=${prevPage}&limit=${limit}`;
  const nextHref = `${basePath}${sep}page=${nextPage}&limit=${limit}`;

  return (
    <div className="flex items-center justify-between mt-2">
       {/* Current page indicator. */}
      <div className="text-sm text-muted-foreground">
        Page {page} of {lastPage}
      </div>

      {/* Navigation buttons Previous and Next. */}
      <div className="flex gap-2">
        <Button asChild variant="secondary">
          <Link href={prevHref}>Prev</Link>
        </Button>

        <Button asChild variant="secondary">
          <Link href={nextHref}>Next</Link>
        </Button>
      </div>
    </div>
  );
}
