import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PaginationControls({
  page,
  limit,
  total,
  basePath,
}: {
  page: number;
  limit: number;
  total: number;
  basePath: string; // "/" OU "/search/title?title=abc"
}) {
  const lastPage = Math.max(1, Math.ceil(total / limit));
  const prevPage = page <= 1 ? lastPage : page - 1;
  const nextPage = page >= lastPage ? 1 : page + 1;

  const sep = basePath.includes("?") ? "&" : "?";

  const prevHref = `${basePath}${sep}page=${prevPage}&limit=${limit}`;
  const nextHref = `${basePath}${sep}page=${nextPage}&limit=${limit}`;

  return (
    <div className="flex items-center justify-between mt-2">
      <div className="text-sm text-muted-foreground">
        Page {page} of {lastPage}
      </div>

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
