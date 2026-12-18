"use client";

import { useState } from "react";
import { addStream } from "@/lib/api";
import type { SpaceDetail } from "@/lib/types";
import { Button, Card, ErrorText, getErrorMessage } from "@/components/ui";

export function AddStreamForm({ space, onAdded }: { space: SpaceDetail; onAdded: () => void }) {
    const [url, setUrl] = useState("");
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setAdding(true);
        setError("");
        try {
            await addStream(space.id, url.trim());
            setUrl("");
            onAdded();
        } catch (err) {
            setError(getErrorMessage(err));
        }
        setAdding(false);
    }

    return (
        <Card>
            <h2 className="font-semibold">Add a song</h2>
            <form onSubmit={handleSubmit} className="mt-3 space-y-3">
                <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={!space.isActive}
                    placeholder={space.isActive ? "Paste a YouTube or Spotify link" : "This space is paused"}
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-violet-400 disabled:opacity-50"
                />
                <ErrorText>{error}</ErrorText>
                <Button type="submit" disabled={adding || !url.trim() || !space.isActive} className="w-full">
                    {adding ? "Adding..." : "Add to queue"}
                </Button>
            </form>
        </Card>
    );
}
