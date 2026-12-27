import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

/** The message for a slug that RAWG does not know. Pass the title as a heading. */
export function GameNotFound({ children }: { children: React.ReactNode }) {
  return (
    <Empty className="py-24">
      <EmptyHeader>
        <EmptyTitle>{children}</EmptyTitle>
        <EmptyDescription>
          This game isn&apos;t in the catalog.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/games" className={buttonVariants({ size: "lg" })}>
          Browse the catalog
        </Link>
      </EmptyContent>
    </Empty>
  );
}
