"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createSpace, listSpaces } from "@/lib/api";
import type { SpaceListItem } from "@/lib/types";
import { Button, Card, ErrorText, Skeleton, getErrorMessage } from "@/components/ui";

export function SpacesDashboard() {
    const [showMine, setShowMine] = useState(false);
    const [spaces, setSpaces] = useState<SpaceListItem[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false; // ignore the answer if the tab changed meanwhile
        listSpaces(showMine)
            .then((data) => !cancelled && setSpaces(data))
            .catch((err) => !cancelled && setError(getErrorMessage(err)));
        return () => { cancelled = true; };
    }, [showMine]);

    function switchTab(mine: boolean) {
        setShowMine(mine);
        setSpaces(null);
        setError("");
    }

    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">Spaces</h1>
                        <p className="mt-1 text-zinc-400">Jump into a room or start your own.</p>
                    </div>
                    <div className="flex gap-1 rounded-lg border border-white/10 p-1 text-sm">
                        <TabButton active={!showMine} onClick={() => switchTab(false)}>All active</TabButton>
                        <TabButton active={showMine} onClick={() => switchTab(true)}>Hosted by me</TabButton>
                    </div>
                </div>

                <SpaceList spaces={spaces} error={error} showMine={showMine} />
            </div>

            <aside>
                <CreateSpaceForm />
            </aside>
        </div>
    );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            className={`rounded-md px-3 py-1.5 ${active ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"}`}
        >
            {children}
        </button>
    );
}

function SpaceList({ spaces, error, showMine }: { spaces: SpaceListItem[] | null; error: string; showMine: boolean }) {
    if (error) return <ErrorText>{error}</ErrorText>;

    if (!spaces) {
        return (
            <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
            </div>
        );
    }

    if (spaces.length === 0) {
        return (
            <Card className="py-12 text-center text-zinc-400">
                {showMine ? "You aren't hosting any spaces yet." : "No active spaces right now."}
            </Card>
        );
    }

    return (
        <ul className="grid gap-4 sm:grid-cols-2">
            {spaces.map((space) => (
                <li key={space.id}>
                    <Link
                        href={`/spaces/${space.id}`}
                        className="block rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-violet-400/50"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <h2 className="text-lg font-semibold">{space.name}</h2>
                            {space.isActive
                                ? <span className="text-xs text-emerald-400">● Live</span>
                                : <span className="text-xs text-zinc-500">Paused</span>}
                        </div>
                        <p className="mt-1 text-sm text-zinc-400">Hosted by {space.host.name ?? "someone"}</p>
                        <p className="mt-6 text-sm text-zinc-500">{space._count.streams} songs</p>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

function CreateSpaceForm() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const space = await createSpace(name);
            router.push(`/spaces/${space.id}`);
        } catch (err) {
            setError(getErrorMessage(err));
            setSaving(false);
        }
    }

    return (
        <Card>
            <h2 className="font-semibold">Start a space</h2>
            <p className="mt-1 text-sm text-zinc-400">You&apos;ll be the host and control playback.</p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={50}
                    placeholder="e.g. Friday Night Vibes"
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-violet-400"
                />
                <ErrorText>{error}</ErrorText>
                <Button type="submit" disabled={saving || !name.trim()} className="w-full">
                    {saving ? "Creating..." : "Create space"}
                </Button>
            </form>
        </Card>
    );
}
