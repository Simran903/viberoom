"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export function AuthButton() {
    const { data: session, status } = useSession();

    if (status === "loading") {
        return <span className="text-sm text-gray-500">Loading…</span>;
    }

    if (!session) {
        return (
            <button
                onClick={() => signIn("google")}
                className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
                Sign in with Google
            </button>
        );
    }

    return (
        <div className="flex items-center gap-3">
            {session.user?.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.image} alt="" className="h-8 w-8 rounded-full" />
            )}
            <span className="text-sm">{session.user?.name ?? session.user?.email}</span>
            <button
                onClick={() => signOut()}
                className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-100"
            >
                Sign out
            </button>
        </div>
    );
}
