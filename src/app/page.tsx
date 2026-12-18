import Link from "next/link";
import { GooeyBlobs } from "@/components/ui";
import { MusicPile } from "./MusicPile";

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative h-svh min-h-[700px] overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,var(--color-secondary-900),var(--color-background-950))]">
        {/* Soft colored glows behind the headline */}
        <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-primary-500/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-32 top-32 h-96 w-96 rounded-full bg-accent-500/30 blur-3xl" />

        {/* Text sits under the falling instruments; only the button stays on top so it can be clicked */}
        <div className="pointer-events-none absolute inset-x-0 top-[calc(9%+4.5rem)] flex flex-col items-center px-6 text-center">
          <span className="flex items-center gap-2 rounded-full border border-background-700 bg-background-900/70 px-4 py-1.5 text-sm text-text-200">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-300" />
            Shared music rooms
          </span>

          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            Let the room pick{" "}
            <br className="hidden sm:block" />
            <span className="bg-linear-to-r from-text-50 via-accent-300 to-secondary-400 bg-clip-text text-transparent">
              the next song
            </span>
          </h1>

          <Link href="/spaces" className="gooey-button pointer-events-auto relative z-20 mt-10">
            Browse spaces
            <GooeyBlobs />
          </Link>
        </div>

        <div className="absolute inset-0 z-10">
          <MusicPile />
        </div>
      </section>
    </main>
  );
}
