import type { HistoryStream } from "@/lib/types";
import { Card, ListHeader, Thumb, timeAgo } from "@/components/ui";

export function History({ songs }: { songs: HistoryStream[] }) {
    return (
        <Card className="p-0">
            <ListHeader title="Recently played" />

            {songs.length === 0 && (
                <p className="border-t border-background-800 px-6 py-12 text-center text-sm text-text-400">Nothing has played yet.</p>
            )}

            <ul className="divide-y divide-background-800 border-t border-background-800 empty:hidden">
                {songs.map((song) => (
                    <li key={song.id} className="flex items-center gap-4 px-6 py-4">
                        <Thumb src={song.smallImg} className="h-9 w-14" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-text-200">{song.title}</p>
                            <p className="mt-1 text-sm text-text-400">{song.addedByUser.name} · ▲ {song.upvoteCount}</p>
                        </div>
                        <span className="shrink-0 text-sm text-text-400">{timeAgo(song.playedTs)}</span>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
