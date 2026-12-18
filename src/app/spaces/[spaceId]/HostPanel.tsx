"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clearQueue, deleteSpace, updateSpace } from "@/lib/api";
import type { SpaceDetail } from "@/lib/types";
import { Button, Card, ErrorText, getErrorMessage } from "@/components/ui";

type Props = {
    space: SpaceDetail;
    queueLength: number;
    onChange: () => void;
};

export function HostPanel({ space, queueLength, onChange }: Props) {
    const router = useRouter();
    const [name, setName] = useState(space.name);
    const [error, setError] = useState("");

    async function handleRename(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        try {
            await updateSpace(space.id, { name });
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    async function handleTogglePause() {
        setError("");
        try {
            await updateSpace(space.id, { isActive: !space.isActive });
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    async function handleClearQueue() {
        if (!confirm("Remove every song from the queue?")) return;
        setError("");
        try {
            await clearQueue(space.id);
            onChange();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    async function handleDelete() {
        if (!confirm(`Delete "${space.name}"? This can't be undone.`)) return;
        setError("");
        try {
            await deleteSpace(space.id);
            router.push("/spaces");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <Card>
            <h2 className="font-semibold">Host controls</h2>

            <form onSubmit={handleRename} className="mt-4 flex gap-2">
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={50}
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-violet-400"
                />
                <Button type="submit" variant="secondary" disabled={!name.trim() || name === space.name}>
                    Rename
                </Button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={handleTogglePause}>
                    {space.isActive ? "Pause space" : "Resume space"}
                </Button>
                <Button variant="secondary" onClick={handleClearQueue} disabled={queueLength === 0}>
                    Clear queue
                </Button>
                <Button variant="danger" onClick={handleDelete}>
                    Delete space
                </Button>
            </div>

            <div className="mt-3">
                <ErrorText>{error}</ErrorText>
            </div>
        </Card>
    );
}
