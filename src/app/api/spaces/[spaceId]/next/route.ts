import { db } from "@/lib/db";
import { jsonError, requireSpaceHost, type SpaceCtx } from "@/lib/guards";

// POST: play the most-upvoted unplayed stream (host only)
export async function POST(_request: Request, { params }: SpaceCtx) {
    const { spaceId } = await params;
    const guard = await requireSpaceHost(spaceId);
    if (!guard.ok) return guard.response;
    if (!guard.space.isActive) return jsonError("This space is not active", 409);

    const result = await db.$transaction(async (tx) => {
        // 1. pick the top of the queue (same ordering as GET /streams)
        const next = await tx.stream.findFirst({
            where: { spaceId, active: true, played: false },
            orderBy: [{ upvotes: { _count: "desc" } }, { createAt: "asc" }],
            select: { id: true },
        });
        if (!next) return { kind: "empty" as const };

        // 2. claim it; only succeeds if nobody else marked it played first
        const { count } = await tx.stream.updateMany({
            where: { id: next.id, played: false },
            data: { played: true, playedTs: new Date() },
        });
        if (count === 0) return { kind: "conflict" as const };

        // 3. point the space's CurrentStream at it
        const current = await tx.currentStream.upsert({
            where: { spaceId },
            create: { spaceId, userId: guard.userId, streamId: next.id },
            update: { streamId: next.id },
            select: {
                stream: {
                    select: {
                        id: true, type: true, url: true, extractedId: true,
                        title: true, smallImg: true, bigImg: true, playedTs: true,
                    },
                },
            },
        });
        return { kind: "ok" as const, stream: current.stream };
    });

    if (result.kind === "empty") return jsonError("The queue is empty", 404);
    if (result.kind === "conflict") return jsonError("Another request already advanced the queue, try again", 409);
    return Response.json({ stream: result.stream });
}