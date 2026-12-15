import { db } from "@/lib/db";
import { jsonError, requireSpaceHost, requireUser, type SpaceCtx } from "@/lib/guards";
import { fetchStreamMeta, parseStreamUrl } from "@/lib/streams";
import z from "zod";

const AddStreamSchema = z.object({
    url: z.string().trim().min(1, "url is required"),
});

// POST: add a YouTube/Spotify link to this space's queue
export async function POST(request: Request, { params }: SpaceCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { spaceId } = await params;

    const parsed = AddStreamSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400);

    const source = parseStreamUrl(parsed.data.url);
    if (!source) return jsonError("Only YouTube videos or Spotify tracks are supported", 400);

    const space = await db.space.findUnique({
        where: { id: spaceId },
        select: { hostId: true, isActive: true },
    });
    if (!space) return jsonError("Space not found", 404);
    if (!space.isActive) return jsonError("This space is not active", 409);

    const duplicate = await db.stream.findFirst({
        where: { spaceId, extractedId: source.extractedId, active: true, played: false },
        select: { id: true },
    });
    if (duplicate) return jsonError("That song is already in the queue", 409);

    const meta = await fetchStreamMeta(source);
    if (!meta) return jsonError("Couldn't load that link. Is it public?", 422);

    const stream = await db.stream.create({
        data: {
            ...source,              // type, extractedId
            ...meta,                // title, smallImg, bigImg
            url: parsed.data.url,
            spaceId,
            userId: space.hostId,   // the space owner
            addedBy: user.userId,   // who added it
        },
        select: {
            id: true, type: true, url: true, extractedId: true,
            title: true, smallImg: true, bigImg: true, createAt: true,
        },
    });

    return Response.json({ stream }, { status: 201 });

}

// GET: the queue, meaning active and not yet played, most upvoted first
export async function GET(_request: Request, { params }: SpaceCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { spaceId } = await params;

    const space = await db.space.findUnique({ where: { id: spaceId }, select: { id: true } });
    if (!space) return jsonError("Space not found", 404);

    const streams = await db.stream.findMany({
        where: { spaceId, active: true, played: false },
        orderBy: [
            { upvotes: { _count: "desc" } }, // most upvotes first
            { createAt: "asc" },             // ties: whoever was added first
        ],
        select: {
            id: true, type: true, url: true, extractedId: true,
            title: true, smallImg: true, bigImg: true, createAt: true,
            addedByUser: { select: { id: true, name: true } },
            _count: { select: { upvotes: true } },
            // only *my* upvote, if any, to tell whether I've upvoted this one
            upvotes: { where: { userId: user.userId }, select: { id: true } },
        },
    });

    return Response.json({
        streams: streams.map(({ _count, upvotes, ...s }) => ({
            ...s,
            upvoteCount: _count.upvotes,
            hasUpvoted: upvotes.length > 0,
        })),
    });
}

// DELETE: clear the queue (host only)
export async function DELETE(_request: Request, { params }: SpaceCtx) {
    const { spaceId } = await params;
    const guard = await requireSpaceHost(spaceId);
    if (!guard.ok) return guard.response;

    const { count } = await db.stream.deleteMany({
        where: {
            spaceId,
            played: false,
            currentStream: { is: null }, // keep the song that's playing right now
        },
    });

    return Response.json({ deleted: count });
}