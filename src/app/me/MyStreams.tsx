"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listMyStreams } from "@/lib/api";
import type { MyStream } from "@/lib/types";
import { Card, ErrorText, ListHeader, Skeleton, Thumb, TypeBadge, getErrorMessage, timeAgo } from "@/components/ui";

export function MyStreams() {
    const [songs, setSongs] = useState<MyStream[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        listMyStreams()
            .then(setSongs)
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <ErrorText>{error}</ErrorText>;

    if (!songs) return <Skeleton className="h-48" />;

    if (songs.length === 0) {
        return (
            <Card className="py-16 text-center text-text-300">
                You haven&apos;t added any songs yet. <Link href="/spaces" className="text-accent-300 hover:underline">Find a space</Link>
            </Card>
        );
    }

    return (
        <Card className="p-0">
            <ListHeader title="Songs" count={`${songs.length} added`} />
            <ul className="divide-y divide-background-800 border-t border-background-800">
                {songs.map((song) => (
                    <li key={song.id} className="flex items-center gap-4 px-6 py-4">
                        <Thumb src={song.smallImg} />
                        <div className="min-w-0 flex-1">
                            <a href={song.url} target="_blank" rel="noreferrer" className="block truncate font-bold hover:underline">
                                {song.title}
                            </a>
                            <p className="mt-1.5 flex items-center gap-2 text-sm text-text-400">
                                <TypeBadge type={song.type} />
                                {song.space && <Link href={`/spaces/${song.space.id}`} className="hover:text-text-50">{song.space.name}</Link>}
                                · {timeAgo(song.createAt)}
                            </p>
                        </div>
                        <span className="w-10 text-right text-sm text-text-300">▲ {song._count.upvotes}</span>
                        <span className="w-16 text-right text-sm text-text-400">{song.played ? "Played" : "Queued"}</span>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
