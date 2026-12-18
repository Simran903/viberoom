"use client";

import { useState } from "react";
import { playNext, stopCurrent } from "@/lib/api";
import type { CurrentStream, QueueStream, SpaceDetail } from "@/lib/types";
import { Button, Card, ErrorText, Thumb, TypeBadge, getErrorMessage, timeAgo } from "@/components/ui";

type Props = {
    space: SpaceDetail;
    current: CurrentStream | null;
    upNext: QueueStream | undefined;
    isHost: boolean;
    onChange: () => void;
};

export function NowPlaying({ space, current, upNext, isHost, onChange }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleNext() {
        setLoading(true);
        setError("");
        try {
            await playNext(space.id);
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
        setLoading(false);
    }

    async function handleStop() {
        setLoading(true);
        setError("");
        try {
            await stopCurrent(space.id);
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
        setLoading(false);
    }

    return (
        <Card className="overflow-hidden p-0">
            {current ? (
                <Player song={current} />
            ) : (
                <div className="flex aspect-video items-center justify-center bg-zinc-900 text-zinc-500">
                    Nothing playing
                </div>
            )}

            <div className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase text-violet-300">Now playing</p>
                    {current ? (
                        <>
                            <h2 className="mt-1 truncate text-lg font-semibold">{current.title}</h2>
                            <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                                <TypeBadge type={current.type} />
                                added by {current.addedByUser?.name ?? "someone"} · started {timeAgo(current.playedTs)}
                            </p>
                        </>
                    ) : (
                        <p className="mt-1 text-zinc-500">—</p>
                    )}
                </div>

                {isHost && (
                    <div className="flex gap-2">
                        {current && (
                            <Button variant="secondary" disabled={loading} onClick={handleStop}>Stop</Button>
                        )}
                        <Button disabled={loading || !space.isActive || (!upNext && !current)} onClick={handleNext}>
                            Play next
                        </Button>
                    </div>
                )}
            </div>

            {upNext && (
                <div className="flex items-center gap-3 border-t border-white/10 px-5 py-3 text-sm">
                    <span className="text-zinc-500">Up next</span>
                    <Thumb src={upNext.smallImg} className="h-8 w-14" />
                    <span className="truncate text-zinc-300">{upNext.title}</span>
                </div>
            )}

            {error && <div className="px-5 pb-4"><ErrorText>{error}</ErrorText></div>}
        </Card>
    );
}

function Player({ song }: { song: CurrentStream }) {
    if (song.type === "Spotify") {
        return (
            <iframe
                key={song.id}
                src={`https://open.spotify.com/embed/track/${song.extractedId}`}
                className="h-[352px] w-full"
                allow="autoplay; encrypted-media"
                title={song.title}
            />
        );
    }

    return (
        <iframe
            key={song.id}
            src={`https://www.youtube.com/embed/${song.extractedId}?autoplay=1`}
            className="aspect-video w-full"
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
            title={song.title}
        />
    );
}
