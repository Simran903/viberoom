"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clearQueue, deleteSpace, updateSpace } from "@/lib/api";
import type { SpaceDetail } from "@/lib/types";
import { Button, Card, ErrorText, Input, getErrorMessage } from "@/components/ui";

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
            <h2 className="font-bold">Host controls</h2>

            <form onSubmit={handleRename} className="mt-6">
                <label htmlFor="space-name" className="text-sm text-text-400">Name</label>
                <div className="mt-2 flex gap-3">
                    <Input id="space-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
                    <Button type="submit" variant="secondary" size="small" className="shrink-0" disabled={!name.trim() || name === space.name}>
                        Rename
                    </Button>
                </div>
            </form>

            <div className="mt-6">
                <p className="text-sm text-text-400">Playback</p>
                <div className="mt-2 flex flex-wrap gap-3">
                    <Button variant="secondary" size="small" onClick={handleTogglePause}>
                        {space.isActive ? "Pause space" : "Resume space"}
                    </Button>
                    <Button variant="secondary" size="small" onClick={handleClearQueue} disabled={queueLength === 0}>
                        Clear queue
                    </Button>
                </div>
            </div>

            <div className="mt-6 border-t border-background-800 pt-6">
                <Button variant="danger" size="small" onClick={handleDelete}>
                    Delete space
                </Button>
            </div>

            {error && <div className="mt-4"><ErrorText>{error}</ErrorText></div>}
        </Card>
    );
}
