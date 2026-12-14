import { auth } from "@/lib/auth";
import { db } from "@/src/prisma/db";
import z from "zod";

type Ctx = { params: Promise<{ spaceId: string }> };

const UpdateSpaceSchema = z.object({
    name: z.string().trim().min(1).max(50).optional(),
    isActive: z.boolean().optional(),
})
    .refine((d) => d.name !== undefined || d.isActive !== undefined, {
        message: "Provide name or isActive",
    })

// GET /api/spaces/[spaceId]: details, host and current stream
export async function GET(_request: Request, { params }: Ctx) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    if (!space) {
        return Response.json({ error: "Space not found" }, { status: 404 });
    }
    return Response.json({ space });
}

// PATCH /api/spaces/[spaceId]: rename / toggle isActive (host only)
export async function PATCH(request: Request, { params }: Ctx) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId } = await params;

    const parsed = UpdateSpaceSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const existing = await db.space.findUnique({
        where: { id: spaceId },
        select: { hostId: true }
    })
    if (!existing) {
        return Response.json({ error: "Space not found" }, { status: 404 });
    }

    if (existing.hostId !== session.user.id) {
        return Response.json({ error: "Only the host can update this space" }, { status: 403 });
    }

    const space = await db.space.update({
        where: { id: spaceId },
        data: parsed.data,
        select: {
            id: true,
            name: true,
            isActive: true,
        }
    })
    return Response.json({ space });
}

// DELETE /api/spaces/[spaceId]: host only; streams + current stream cascade
export async function DELETE(_request: Request, { params }: Ctx) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId } = await params;

    const existing = await db.space.findUnique({
        where: { id: spaceId },
        select: { hostId: true }
    })

    if (!existing) {
        return Response.json(
            { error: "Space not found" },
            { status: 404 }
        );
    }

    if (existing.hostId !== session.user.id) {
        return Response.json({ error: "Only the host can delete this space" }, { status: 403 });
    }

    await db.space.delete({
        where: { id: spaceId },
    })

    return Response.json({ message: "Space deleted" });
}