import type { Metadata } from "next";
import { Figtree, Tenor_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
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
  title: "Vesper",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html
      lang="en"
      className={cn(figtree.variable, tenorSans.variable)}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <header className="flex justify-end px-5 py-3.5 md:px-12">
            <ThemeToggle />
          </header>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
