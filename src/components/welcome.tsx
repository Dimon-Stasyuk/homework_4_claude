import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";

/**
 * The welcome block of the home page. Pass the title as a heading, and a
 * `WelcomeCover` to put behind the text.
 *
 * The middle stop of the fade is at the top padding, where the text starts. So
 * however the text wraps, it stands on at least 75% `background`, which keeps
 * `foreground` text above 4.5:1 over any picture in both themes. Change the
 * padding and the stop together.
 */
export function Welcome({
  cover,
  children,
}: {
  cover?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-muted">
      <div className="absolute inset-0 -z-10">{cover}</div>
      <div className="bg-linear-to-b from-transparent via-background/75 via-[11rem] to-background pt-[11rem] md:via-[18rem] md:pt-[18rem]">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 pb-12 md:px-12">
          <div className="text-display">{children}</div>
          <p className="max-w-[60ch] text-body">
            Search the catalog by name or browse it by genre.
          </p>
          <Link href="/games" className={buttonVariants({ size: "lg" })}>
            Browse the catalog
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Fills the welcome block. A cover that fails leaves the plain background. */
export function WelcomeCover({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="100vw"
      loading="eager"
      fetchPriority="high"
      className="object-cover"
    />
  );
}
