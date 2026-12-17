import { db } from "@/lib/db";
import { jsonError, requireUser, type SpaceCtx } from "@/lib/guards";

// GET: streams already played, newest first. ?limit=20 (max 100)
export async function GET(request: Request, { params }: SpaceCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { spaceId } = await params;

    const space = await db.space.findUnique({ where: { id: spaceId }, select: { id: true } });
    if (!space) return jsonError("Space not found", 404);

    const limitParam = Number(new URL(request.url).searchParams.get("limit") ?? 20);
    const limit = Number.isInteger(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 20;

    const streams = await db.stream.findMany({
        where: {
            spaceId,
            played: true,
            currentStream: { is: null }, // leave out the song playing right now
        },
        orderBy: { playedTs: "desc" },
        take: limit,
        select: {
            id: true, type: true, url: true, extractedId: true,
            title: true, smallImg: true, playedTs: true,
            addedByUser: { select: { id: true, name: true } },
            _count: { select: { upvotes: true } },
        },
    });

    return Response.json({
        streams: streams.map(({ _count, ...s }) => ({ ...s, upvoteCount: _count.upvotes })),
    });
}