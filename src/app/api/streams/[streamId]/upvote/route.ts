import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/guards";

type StreamCtx = { params: Promise<{ streamId: string }> };

async function upvoteCount(streamId: string) {
    return db.upvote.count({ where: { streamId } });
}

export async function POST(_request: Request, { params }: StreamCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { streamId } = await params;

    const stream = await db.stream.findUnique({
        where: { id: streamId },
        select: { id: true },
    })

    if (!stream) return jsonError("Stream not found", 404);

    try {
        await db.upvote.create({
            data: { userId: user.userId, streamId },
        })
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
            return jsonError("You already upvoted this stream", 409);
        }
        throw e;
    }

    return Response.json(
        { message: "Upvoted", upvotes: await upvoteCount(streamId) },
        { status: 201 },
    );
}

export async function DELETE(_request: Request, { params }: StreamCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const { streamId } = await params;

    const { count } = await db.upvote.deleteMany({
        where: { userId: user.userId, streamId }
    })

    if (count === 0) return jsonError("You haven't upvoted this stream", 404);

    return Response.json({ message: "Upvote removed", upvotes: await upvoteCount(streamId) });

}