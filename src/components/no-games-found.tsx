import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

/** The message for a Catalog page without games. Pass the title as a heading. */
export function NoGamesFound({ children }: { children: React.ReactNode }) {
  return (
    <Empty className="py-24">
      <EmptyHeader>
        <EmptyTitle>{children}</EmptyTitle>
        <EmptyDescription>
          Try another name or clear the filter.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          href="/games"
          // Without `cn`, the transparent border of the base style hides the outline.
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Clear search and filter
        </Link>
      </EmptyContent>
    </Empty>
  );
}
