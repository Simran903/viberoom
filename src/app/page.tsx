import Link from "next/link";
import { GooeyBlobs } from "@/components/ui";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Let the room pick the next song</h1>
      <p className="mt-6 max-w-xl text-xl text-text-300">
        Open a space, share the link, and everyone adds YouTube or Spotify songs.
        The song with the most upvotes plays next.
      </p>
      <Link href="/spaces" className="gooey-button mt-12">
        Browse spaces
        <GooeyBlobs />
      </Link>
    </main>
  );
}
