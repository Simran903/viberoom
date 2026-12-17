import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
    const session = await auth();
    if (!session?.user?.email) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const streams = await db.stream.findMany({
        where: {
            addedByUser: { email: session.user.email }
        },
        orderBy: { createAt: "desc" },
        select: {
            id: true,
            type: true,
            url: true,
            extractedId: true,
            title: true,
            smallImg: true,
            bigImg: true,
            active: true,
            played: true,
            createAt: true,
            space: { select: { id: true, name: true } },
            _count: { select: { upvotes: true } },
        }
    })

    return Response.json({ streams });
}