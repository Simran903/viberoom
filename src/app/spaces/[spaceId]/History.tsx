import type { HistoryStream } from "@/lib/types";
import { Card, Thumb, timeAgo } from "@/components/ui";

export function History({ songs }: { songs: HistoryStream[] }) {
    return (
        <Card className="p-0">
            <h2 className="px-5 pt-5 font-semibold">Recently played</h2>

            {songs.length === 0 && <p className="px-5 py-8 text-sm text-zinc-500">Nothing has played yet.</p>}

            <ul className="mt-3 divide-y divide-white/5">
                {songs.map((song) => (
                    <li key={song.id} className="flex items-center gap-3 px-5 py-3">
                        <Thumb src={song.smallImg} className="h-9 w-14" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-zinc-300">{song.title}</p>
                            <p className="text-xs text-zinc-500">{song.addedByUser.name} · ▲ {song.upvoteCount}</p>
                        </div>
                        <span className="text-xs text-zinc-500">{timeAgo(song.playedTs)}</span>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
