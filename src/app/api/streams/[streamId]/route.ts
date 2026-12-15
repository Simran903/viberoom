import { db } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/guards";

type StreamCtx = { params: Promise<{ streamId: string }> };

// GET: one stream
export async function GET(_request: Request, { params }: StreamCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { streamId } = await params;

    const stream = await db.stream.findUnique({
        where: { id: streamId },
        select: {
            id: true, type: true, url: true, extractedId: true,
            title: true, smallImg: true, bigImg: true,
            active: true, played: true, playedTs: true, createAt: true,
            space: { select: { id: true, name: true } },
            addedByUser: { select: { id: true, name: true } },
            _count: { select: { upvotes: true } },
        },
    });
    if (!stream) return jsonError("Stream not found", 404);

    return Response.json({ stream });
}

// DELETE: remove a stream (the person who added it, or the space host)
export async function DELETE(_request: Request, { params }: StreamCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { streamId } = await params;

    const stream = await db.stream.findUnique({
        where: { id: streamId },
        select: { addedBy: true, space: { select: { hostId: true } } },
    });
    if (!stream) return jsonError("Stream not found", 404);

    const isAdder = stream.addedBy === user.userId;
    const isHost = stream.space?.hostId === user.userId;
    if (!isAdder && !isHost) {
        return jsonError("Only the person who added it or the host can remove it", 403);
    }

    await db.stream.delete({ where: { id: streamId } });
    return Response.json({ message: "Stream deleted" });
}