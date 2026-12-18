"use client";

import { useState } from "react";
import { deleteStream, removeUpvote, upvote } from "@/lib/api";
import type { QueueStream } from "@/lib/types";
import { Card, ErrorText, Thumb, TypeBadge, getErrorMessage } from "@/components/ui";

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
            <h2 className="px-5 pt-5 font-semibold">Queue ({songs.length})</h2>
            {error && <div className="px-5 pt-2"><ErrorText>{error}</ErrorText></div>}

            {songs.length === 0 && (
                <p className="px-5 py-10 text-center text-sm text-zinc-500">The queue is empty. Add the first song!</p>
            )}

            <ol className="mt-3 divide-y divide-white/5">
                {songs.map((song) => {
                    const canRemove = isHost || song.addedByUser.id === myId;

                    return (
                        <li key={song.id} className="flex items-center gap-3 px-5 py-3">
                            <Thumb src={song.smallImg} className="h-10 w-16" />

                            <div className="min-w-0 flex-1">
                                <a href={song.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">
                                    {song.title}
                                </a>
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                                    <TypeBadge type={song.type} />
                                    {song.addedByUser.name}
                                </p>
                            </div>

                            {canRemove && (
                                <button onClick={() => handleRemove(song)} title="Remove" className="px-1 text-zinc-500 hover:text-red-300">
                                    ✕
                                </button>
                            )}

                            <button
                                onClick={() => handleVote(song)}
                                className={`w-11 rounded-lg border py-1 text-xs font-semibold ${song.hasUpvoted
                                    ? "border-violet-400 bg-violet-500/20 text-violet-200"
                                    : "border-white/10 text-zinc-400 hover:text-white"}`}
                            >
                                ▲ {song.upvoteCount}
                            </button>
                        </li>
                    );
                })}
            </ol>
        </Card>
    );
}
