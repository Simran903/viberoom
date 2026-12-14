import { db } from "@/src/prisma/db";
import { auth } from "./auth";

export type SpaceCtx = { params: Promise<{ spaceId: string }> };

type Fail = { ok: false; response: Response };

export function jsonError(message: string, status: number) {
    return Response.json({ error: message }, { status });
}

/** Logged in? → { ok, userId } or a 401 response. */
export async function requireUser(): Promise<{ ok: true; userId: string } | Fail> {
    const session = await auth();
    if (!session?.user?.id) {
        return { ok: false, response: jsonError("Unauthorized", 401) };
    }
    return { ok: true, userId: session.user.id };
}

/** Logged in AND host of this space? → { ok, userId, space } or a 401/404/403 response. */
export async function requireSpaceHost(spaceId: string): Promise<
    | { ok: true; userId: string; space: { id: string; hostId: string; isActive: boolean } }
    | Fail
> {
    const user = await requireUser();
    if (!user.ok) return user;

    const space = await db.space.findUnique({
        where: { id: spaceId },
        select: { id: true, hostId: true, isActive: true },
    });
    if (!space) {
        return { ok: false, response: jsonError("Space not found", 404) };
    }
    if (space.hostId !== user.userId) {
        return { ok: false, response: jsonError("Only the host can manage this space", 403) };
    }

    return { ok: true, userId: user.userId, space };
}