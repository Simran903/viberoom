"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, getCurrent, getMe, getSpace, listHistory, listQueue } from "@/lib/api";
import type { CurrentStream, HistoryStream, QueueStream, SpaceDetail } from "@/lib/types";
import { Card, ErrorText, PageHeader, getErrorMessage } from "@/components/ui";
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
            <Card className="mx-auto max-w-md py-16 text-center">
                <p className="text-text-200">{notFound}</p>
                <Link href="/spaces" className="mt-6 inline-block text-sm text-accent-300 hover:underline">← Back to spaces</Link>
            </Card>
        );
    }

    if (!room) return <RoomSkeleton />;

    const { space, current, queue, history, myId } = room;
    const isHost = space.host.id === myId;

    return (
        <div>
            <PageHeader
                backHref="/spaces"
                backLabel="Spaces"
                title={
                    <>
                        {space.name}
                        {!space.isActive && <span className="ml-3 align-middle text-sm font-normal text-secondary-300">Paused</span>}
                    </>
                }
                subtitle={`Hosted by ${isHost ? "you" : space.host.name} · ${queue.length} in queue`}
            />

            {error && <div className="mb-6"><ErrorText>{error}</ErrorText></div>}

            {/* Phones: player, sidebar, history. Wide screens: sidebar on the right, history under the player. */}
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px] lg:grid-rows-[auto_1fr]">
                <div className="lg:col-start-1 lg:row-start-1">
                    <NowPlaying space={space} current={current} upNext={queue[0]} isHost={isHost} onChange={reload} />
                </div>

                <div className="space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                    <AddStreamForm space={space} onAdded={reload} />
                    <Queue songs={queue} myId={myId} isHost={isHost} onChange={reload} />
                    {isHost && <HostPanel space={space} queueLength={queue.length} onChange={reload} />}
                </div>

                <div className="lg:col-start-1 lg:row-start-2">
                    <History songs={history} />
                </div>
            </div>
        </div>
    );
}
