import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-5xl font-bold">Let the room pick the next song</h1>
      <p className="mt-6 max-w-xl text-lg text-zinc-400">
        Open a space, share the link, and everyone adds YouTube or Spotify songs.
        The song with the most upvotes plays next.
      </p>
      <Link href="/spaces" className="mt-10 rounded-lg bg-violet-500 px-6 py-3 font-medium hover:bg-violet-400">
        Browse spaces
      </Link>
    </main>
  );
}
