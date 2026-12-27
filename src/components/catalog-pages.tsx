import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { catalogHref, type CatalogQuery } from "@/lib/catalog-query";
import { cn } from "@/lib/utils";

// Without `cn`, the transparent border of the base style hides the outline.
const LINK = cn(buttonVariants({ variant: "outline", size: "lg" }));

/** Links to the previous and next page of the Catalog, when they exist. */
export function CatalogPages({
  query,
  hasNextPage,
}: {
  query: CatalogQuery;
  hasNextPage: boolean;
}) {
  const { page } = query;
  if (page === 1 && !hasNextPage) {
    return null;
  }

  return (
    <nav aria-label="Pages" className="flex justify-center gap-3">
      {page > 1 ? (
        <Link
          href={catalogHref({ ...query, page: page - 1 })}
          rel="prev"
          className={LINK}
        >
          <ArrowLeftIcon aria-hidden />
          Previous
        </Link>
      ) : null}
      {hasNextPage ? (
        <Link
          href={catalogHref({ ...query, page: page + 1 })}
          rel="next"
          className={LINK}
        >
          Next
          <ArrowRightIcon aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
