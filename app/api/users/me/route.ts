import { auth } from "@/lib/auth";
import { db } from "@/src/prisma/db";

export async function GET() {
    // 1. who is calling?
    const session = await auth();
    if (!session?.user?.email) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Load their profile, choosing fields explicitly
    const user = await db.user.findUnique({
        where: { email: session.user.email },
        select: {
            id: true,
            email: true,
            name: true,
            provider: true
        }
    });
    if (!user) {
        return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json(user);
}