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
  basePath: string; // "/" ou "/search/title" etc
}) {
  const lastPage = Math.max(1, Math.ceil(total / limit));
  const prevPage = page <= 1 ? lastPage : page - 1;
  const nextPage = page >= lastPage ? 1 : page + 1;

  return (
    <div className="flex items-center justify-between mt-2">
      <div className="text-sm text-muted-foreground">
        Page {page} of {lastPage}
      </div>

      <div className="flex gap-2">
        <Button asChild variant="secondary">
          <Link href={`${basePath}?page=${prevPage}&limit=${limit}`}>Prev</Link>
        </Button>

        <Button asChild variant="secondary">
          <Link href={`${basePath}?page=${nextPage}&limit=${limit}`}>Next</Link>
        </Button>
      </div>
    </div>
  );
}
