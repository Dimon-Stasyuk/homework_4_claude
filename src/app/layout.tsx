import type { Metadata } from "next";
import { Figtree, Tenor_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Link from "next/link";
import { Suspense } from "react";
import { NavigationFocus } from "@/components/navigation-focus";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin", "latin-ext"],
  variable: "--font-figtree",
});

const tenorSans = Tenor_Sans({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-tenor-sans",
});

export const metadata: Metadata = {
  title: { default: "Vesper", template: "%s · Vesper" },
  description: "A video game catalog for browsing and looking up games.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html
      lang="en"
      className={cn(figtree.variable, tenorSans.variable)}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <a
            href="#content"
            className="absolute top-2.5 left-5 z-10 flex h-11 items-center rounded-lg bg-popover px-5 text-popover-foreground not-focus:sr-only md:left-12"
          >
            Skip to content
          </a>
          <header className="flex items-center gap-6 px-5 py-3.5 md:px-12">
            <nav aria-label="Main" className="flex flex-1 items-center gap-6">
              <Link
                href="/"
                className="flex min-h-11 items-center font-heading text-heading underline-offset-4 hover:underline"
              >
                Vesper
              </Link>
              <Link
                href="/games"
                className="flex min-h-11 items-center underline-offset-4 hover:underline"
              >
                Catalog
              </Link>
            </nav>
            <ThemeToggle />
          </header>
          {/* The address is known only in the browser or at request time. */}
          <Suspense fallback={null}>
            <NavigationFocus targetId="content" />
          </Suspense>
          {/* Not a control, so it takes the focus without a ring. */}
          <div id="content" className="flex-1 shadow-none outline-none">
            {children}
          </div>
          <footer className="border-t px-5 py-6 text-sm text-muted-foreground md:px-12">
            Game data and images from{" "}
            <a
              href="https://rawg.io"
              className="text-foreground underline underline-offset-4 hover:decoration-2"
            >
              RAWG
            </a>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
