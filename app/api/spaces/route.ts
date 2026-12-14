import { auth } from "@/lib/auth";
import { db } from "@/src/prisma/db";
import z from "zod";

const CreateSpaceSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(50),
});

// POST /api/spaces: create a space; the current user becomes the host
export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = CreateSpaceSchema.safeParse(body);
    if (!parsed.success) {
        return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const space = await db.space.create({
        data: {
            name: parsed.data.name,
            hostId: session.user.id,
        },
        select: {
            id: true,
            name: true,
            isActive: true,
            hostId: true
        }
    })
    return Response.json({ space }, { status: 201 });
}

export async function GET(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const mine = new URL(request.url).searchParams.get("mine") === "true";

    const spaces = await db.space.findMany({
        where:
            mine ? { hostId: session.user.id } : { isActive: true },
        select: {
            id: true,
            name: true,
            isActive: true,
            _count: { select: { streams: true } },
            host: { select: { id: true, name: true } }
        }
    })
    return Response.json({ spaces });
}