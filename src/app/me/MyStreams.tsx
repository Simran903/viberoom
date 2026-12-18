"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listMyStreams } from "@/lib/api";
import type { MyStream } from "@/lib/types";
import { Card, ErrorText, Skeleton, Thumb, TypeBadge, getErrorMessage, timeAgo } from "@/components/ui";

export function MyStreams() {
    const [songs, setSongs] = useState<MyStream[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        listMyStreams()
            .then(setSongs)
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <div className="mt-8"><ErrorText>{error}</ErrorText></div>;

    if (!songs) return <Skeleton className="mt-8 h-40" />;

    if (songs.length === 0) {
        return (
            <Card className="mt-8 py-12 text-center text-zinc-400">
                You haven&apos;t added any songs yet. <Link href="/spaces" className="text-violet-300 hover:underline">Find a space</Link>
            </Card>
        );
    }

    return (
        <Card className="mt-8 p-0">
            <ul className="divide-y divide-white/5">
                {songs.map((song) => (
                    <li key={song.id} className="flex items-center gap-4 px-5 py-3">
                        <Thumb src={song.smallImg} />
                        <div className="min-w-0 flex-1">
                            <a href={song.url} target="_blank" rel="noreferrer" className="block truncate font-medium hover:underline">
                                {song.title}
                            </a>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                                <TypeBadge type={song.type} />
                                {song.space && <Link href={`/spaces/${song.space.id}`} className="hover:text-white">{song.space.name}</Link>}
                                · {timeAgo(song.createAt)}
                            </p>
                        </div>
                        <span className="text-sm text-zinc-400">▲ {song._count.upvotes}</span>
                        <span className="w-16 text-right text-xs text-zinc-500">{song.played ? "Played" : "Queued"}</span>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
