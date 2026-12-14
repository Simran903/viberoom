import { db } from "@/src/prisma/db";
import z from "zod";
import { jsonError, requireSpaceHost, requireUser, type SpaceCtx } from "@/lib/guards";

const UpdateSpaceSchema = z.object({
    name: z.string().trim().min(1).max(50).optional(),
    isActive: z.boolean().optional(),
})
    .refine((d) => d.name !== undefined || d.isActive !== undefined, {
        message: "Provide name or isActive",
    })

// GET /api/spaces/[spaceId]: details, host and current stream
export async function GET(_request: Request, { params }: SpaceCtx) {
    const user = await requireUser();
    if (!user.ok) return user.response;

    const { spaceId } = await params;

    const space = await db.space.findUnique({
        where: { id: spaceId },
        select: {
            id: true,
            name: true,
            isActive: true,
            host: { select: { id: true, name: true } },
            currentStream: {
                select: {
                    stream: {
                        select: { id: true, type: true, title: true, extractedId: true, bigImg: true },
                    },
                },
            },
            _count: { select: { streams: true } },
        },
    })
    if (!space) return jsonError("Space not found", 404);
    return Response.json({ space });
}

// PATCH /api/spaces/[spaceId]: rename / toggle isActive (host only)
export async function PATCH(request: Request, { params }: SpaceCtx) {
    const { spaceId } = await params;
    const guard = await requireSpaceHost(spaceId);
    if (!guard.ok) return guard.response;

    const parsed = UpdateSpaceSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400);

    const space = await db.space.update({
        where: { id: spaceId },
        data: parsed.data,
        select: { id: true, name: true, isActive: true },
    });
    return Response.json({ space });
}

// DELETE /api/spaces/[spaceId]: host only; streams + current stream cascade
export async function DELETE(_request: Request, { params }: SpaceCtx) {
    const { spaceId } = await params;
    const guard = await requireSpaceHost(spaceId);
    if (!guard.ok) return guard.response;

    await db.space.delete({ where: { id: spaceId } });
    return Response.json({ message: "Space deleted" });
}