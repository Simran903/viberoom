"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export function AuthButton() {
    const { data: session, status } = useSession();

    if (status === "loading") return null;

    if (!session) {
        return (
            <button onClick={() => signIn("google")} className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-black">
                Sign in with Google
            </button>
        );
    }

    return (
        <div className="flex items-center gap-3 text-sm">
            <span className="text-zinc-300">{session.user.name}</span>
            <button onClick={() => signOut()} className="rounded-lg border border-white/15 px-3 py-1.5 hover:bg-white/10">
                Sign out
            </button>
        </div>
    );
}
