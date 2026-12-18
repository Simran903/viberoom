import { MyStreams } from "./MyStreams";

export const metadata = { title: "My songs · VibeRoom" };

export default function MePage() {
    return (
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
            <h1 className="text-3xl font-bold tracking-tight">My songs</h1>
            <p className="mt-1 text-zinc-400">Everything you&apos;ve added, across all spaces.</p>
            <MyStreams />
        </main>
    );
}
