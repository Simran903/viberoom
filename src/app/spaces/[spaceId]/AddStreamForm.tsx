"use client";

import { useState } from "react";
import { addStream } from "@/lib/api";
import type { SpaceDetail } from "@/lib/types";
import { Button, Card, ErrorText, Input, getErrorMessage } from "@/components/ui";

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
            <h2 className="font-bold">Add a song</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={!space.isActive}
                    placeholder={space.isActive ? "Paste a YouTube or Spotify link" : "This space is paused"}
                    aria-label="Song link"
                />
                <ErrorText>{error}</ErrorText>
                <Button type="submit" disabled={adding || !url.trim() || !space.isActive} className="w-full">
                    {adding ? "Adding..." : "Add to queue"}
                </Button>
            </form>
        </Card>
    );
}
