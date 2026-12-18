"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, getCurrent, getMe, getSpace, listHistory, listQueue } from "@/lib/api";
import type { CurrentStream, HistoryStream, QueueStream, SpaceDetail } from "@/lib/types";
import { Card, ErrorText, getErrorMessage } from "@/components/ui";
import { RoomSkeleton } from "./RoomSkeleton";
import { NowPlaying } from "./NowPlaying";
import { AddStreamForm } from "./AddStreamForm";
import { Queue } from "./Queue";
import { History } from "./History";
import { HostPanel } from "./HostPanel";

type Room = {
    myId: string;
    space: SpaceDetail;
    current: CurrentStream | null;
    queue: QueueStream[];
    history: HistoryStream[];
};

async function fetchRoom(spaceId: string): Promise<Room> {
    const [me, space, current, queue, history] = await Promise.all([
        getMe(),
        getSpace(spaceId),
        getCurrent(spaceId),
        listQueue(spaceId),
        listHistory(spaceId),
    ]);
    return { myId: me.id, space, current, queue, history };
}

export function SpaceRoom() {
    const { spaceId } = useParams<{ spaceId: string }>();
    const [room, setRoom] = useState<Room | null>(null);
    const [error, setError] = useState("");
    const [notFound, setNotFound] = useState("");
    const [reloadCount, setReloadCount] = useState(0);

    // Children call this after they change something
    const reload = () => setReloadCount((n) => n + 1);

    // Load now, then every 10 seconds so everyone sees new songs
    useEffect(() => {
        function load() {
            fetchRoom(spaceId)
                .then((data) => {
                    setRoom(data);
                    setError("");
                })
                .catch((err) => {
                    if (err instanceof ApiError && err.status === 401) setNotFound("Sign in to join this space.");
                    else if (err instanceof ApiError && err.status === 404) setNotFound("This space doesn't exist.");
                    else setError(getErrorMessage(err));
                });
        }

        load();
        const timer = setInterval(load, 10_000);
        return () => clearInterval(timer);
    }, [spaceId, reloadCount]);

    if (notFound) {
        return (
            <Card className="mx-auto max-w-md py-12 text-center">
                <p className="text-zinc-300">{notFound}</p>
                <Link href="/spaces" className="mt-6 inline-block text-sm text-violet-300 hover:underline">← Back to spaces</Link>
            </Card>
        );
    }

    if (!room) return <RoomSkeleton />;

    const { space, current, queue, history, myId } = room;
    const isHost = space.host.id === myId;

    return (
        <div className="space-y-6">
            <header>
                <Link href="/spaces" className="text-sm text-zinc-500 hover:text-zinc-300">← Spaces</Link>
                <h1 className="mt-1 text-3xl font-bold">
                    {space.name}
                    {!space.isActive && <span className="ml-3 text-sm font-normal text-amber-300">Paused</span>}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                    Hosted by {isHost ? "you" : space.host.name} · {queue.length} in queue
                </p>
            </header>

            <ErrorText>{error}</ErrorText>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
                <div className="space-y-6">
                    <NowPlaying space={space} current={current} upNext={queue[0]} isHost={isHost} onChange={reload} />
                    <History songs={history} />
                </div>
                <div className="space-y-6">
                    <AddStreamForm space={space} onAdded={reload} />
                    <Queue songs={queue} myId={myId} isHost={isHost} onChange={reload} />
                    {isHost && <HostPanel space={space} queueLength={queue.length} onChange={reload} />}
                </div>
            </div>
        </div>
    );
}
