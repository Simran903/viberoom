"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createSpace, listSpaces } from "@/lib/api";
import type { SpaceListItem } from "@/lib/types";
import { Button, Card, ErrorText, Input, Skeleton, getErrorMessage } from "@/components/ui";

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
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
            <div>
                <div className="mb-6 flex gap-3">
                    <Button size="small" active={!showMine} onClick={() => switchTab(false)}>All active</Button>
                    <Button size="small" active={showMine} onClick={() => switchTab(true)}>Hosted by me</Button>
                </div>
                <SpaceList spaces={spaces} error={error} showMine={showMine} />
            </div>

            <aside className="lg:sticky lg:top-6">
                <CreateSpaceForm />
            </aside>
        </div>
    );
}

function SpaceList({ spaces, error, showMine }: { spaces: SpaceListItem[] | null; error: string; showMine: boolean }) {
    if (error) return <ErrorText>{error}</ErrorText>;

    if (!spaces) {
        return (
            <div className="grid gap-6 sm:grid-cols-2">
                <Skeleton className="h-36" />
                <Skeleton className="h-36" />
            </div>
        );
    }

    if (spaces.length === 0) {
        return (
            <Card className="py-16 text-center text-text-300">
                {showMine ? "You aren't hosting any spaces yet." : "No active spaces right now."}
            </Card>
        );
    }

    return (
        <ul className="grid gap-6 sm:grid-cols-2">
            {spaces.map((space) => (
                <li key={space.id}>
                    <Link
                        href={`/spaces/${space.id}`}
                        className="flex h-full min-h-36 flex-col rounded-2xl border border-background-800 bg-background-900 p-6 transition-colors hover:border-accent-400/50"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <h2 className="text-xl font-bold">{space.name}</h2>
                            {space.isActive
                                ? <span className="text-sm text-accent-400">● Live</span>
                                : <span className="text-sm text-text-400">Paused</span>}
                        </div>
                        <p className="mt-2 text-sm text-text-300">Hosted by {space.host.name ?? "someone"}</p>
                        <p className="mt-auto pt-6 text-sm text-text-400">{space._count.streams} songs</p>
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
            <h2 className="font-bold">Start a space</h2>
            <p className="mt-2 text-sm text-text-300">You&apos;ll be the host and control playback.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={50}
                    placeholder="e.g. Friday Night Vibes"
                    aria-label="Space name"
                />
                <ErrorText>{error}</ErrorText>
                <Button type="submit" disabled={saving || !name.trim()} className="w-full">
                    {saving ? "Creating..." : "Create space"}
                </Button>
            </form>
        </Card>
    );
}
