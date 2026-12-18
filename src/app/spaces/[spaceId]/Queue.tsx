"use client";

import { useState } from "react";
import { deleteStream, removeUpvote, upvote } from "@/lib/api";
import type { QueueStream } from "@/lib/types";
import { Button, Card, ErrorText, ListHeader, Thumb, TypeBadge, getErrorMessage } from "@/components/ui";

type Props = {
    songs: QueueStream[];
    myId: string;
    isHost: boolean;
    onChange: () => void;
};

export function Queue({ songs, myId, isHost, onChange }: Props) {
    const [error, setError] = useState("");

    async function handleVote(song: QueueStream) {
        setError("");
        try {
            if (song.hasUpvoted) await removeUpvote(song.id);
            else await upvote(song.id);
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    async function handleRemove(song: QueueStream) {
        setError("");
        try {
            await deleteStream(song.id);
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <Card className="p-0">
            <ListHeader title="Queue" count={`${songs.length} ${songs.length === 1 ? "song" : "songs"}`} />
            {error && <div className="px-6 pb-4"><ErrorText>{error}</ErrorText></div>}

            {songs.length === 0 && (
                <p className="border-t border-background-800 px-6 py-12 text-center text-sm text-text-400">
                    The queue is empty. Add the first song!
                </p>
            )}

            <ol className="divide-y divide-background-800 border-t border-background-800 empty:hidden">
                {songs.map((song) => {
                    const canRemove = isHost || song.addedByUser.id === myId;

                    return (
                        <li key={song.id} className="flex items-center gap-4 px-6 py-4">
                            <Thumb src={song.smallImg} className="h-10 w-16" />

                            <div className="min-w-0 flex-1">
                                <a href={song.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-bold hover:underline">
                                    {song.title}
                                </a>
                                <p className="mt-1.5 flex items-center gap-2 truncate text-sm text-text-400">
                                    <TypeBadge type={song.type} />
                                    {song.addedByUser.name}
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                {canRemove && (
                                    <Button variant="danger" size="small" title="Remove" onClick={() => handleRemove(song)}>
                                        ✕
                                    </Button>
                                )}
                                <Button
                                    variant="accent"
                                    size="small"
                                    active={song.hasUpvoted}
                                    title={song.hasUpvoted ? "Remove upvote" : "Upvote"}
                                    onClick={() => handleVote(song)}
                                    className="min-w-16"
                                >
                                    ▲ {song.upvoteCount}
                                </Button>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </Card>
    );
}
