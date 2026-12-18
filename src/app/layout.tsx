import type { Metadata } from "next";
import { Noto_Sans_Symbols } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Nav } from "@/components/Nav";
import { GooeyFilter } from "@/components/ui";

const notoSansSymbols = Noto_Sans_Symbols({
  subsets: ["latin", "symbols"],
  weight: ["400", "700"],
  variable: "--font-noto-symbols",
});

export const metadata: Metadata = {
  title: "VibeRoom",
  description: "Shared music queues: add songs, upvote, and listen together.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. Grammarly) add
    // attributes to <html>/<body> before React loads. Only affects these
    // two elements' own attributes, not their children.
    <html lang="en" className={`h-full antialiased ${notoSansSymbols.variable}`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background-950 text-text-50" suppressHydrationWarning>
        <Providers>
          <GooeyFilter />
          <Nav />
          {children}
        </Providers>
      </body>
    </html>
  );
}
