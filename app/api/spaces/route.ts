import { auth } from "@/lib/auth";
import { db } from "@/src/prisma/db";

export async function GET() {
    const session = await auth();
    if (!session?.user?.email) {
        return new Response("Unauthorized", { status: 401 });
    }

    const spaces = await db.space.findMany({
        where: {
            host: { email: session.user.email }
        },
        select: {
            id: true,
            name: true,
            isActive: true,
            _count: { select: { streams: true } },
            currentStream: {
                select: { stream: { select: { id: true, title: true, smallImg: true } } },
            },
        }
    })
    return Response.json({ spaces });
}