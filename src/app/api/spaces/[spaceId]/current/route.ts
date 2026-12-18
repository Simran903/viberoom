import { db } from "@/lib/db";
import { jsonError, requireSpaceHost, requireUser, type SpaceCtx } from "@/lib/guards";

export async function GET(_request: Request, { params }: SpaceCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { spaceId } = await params;

    const space = await db.space.findUnique({
        where: { id: spaceId },
        select: { id: true }
    })
    if (!space) return jsonError("Space not found", 404);

    const current = await db.currentStream.findUnique({
        where: { spaceId },
        select: {
            stream: {
                select: {
                    id: true, type: true, url: true, extractedId: true,
                    title: true, smallImg: true, bigImg: true, playedTs: true,
                    addedByUser: { select: { id: true, name: true } },
                },
            }
        }
    })
    return Response.json({
        stream: current?.stream ?? null
    })
}

export async function DELETE(_request: Request, { params }: SpaceCtx) {
    const { spaceId } = await params;
    const guard = await requireSpaceHost(spaceId);
    if (!guard.ok) return guard.response;

    await db.currentStream.deleteMany(
        { where: { spaceId } }
    );
    return Response.json({ stream: null })
}