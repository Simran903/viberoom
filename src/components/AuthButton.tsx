"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui";

export function AuthButton() {
    const { data: session, status } = useSession();

    if (status === "loading") return null;

    if (!session) {
        return (
            <Button size="small" onClick={() => signIn("google")}>
                <span className="sm:hidden">Sign in</span>
                <span className="hidden sm:inline">Sign in with Google</span>
            </Button>
        );
    }

    return (
        <div className="flex items-center gap-4">
            <span className="hidden text-sm text-text-200 sm:inline">{session.user.name}</span>
            <Button variant="secondary" size="small" onClick={() => signOut()}>
                Sign out
            </Button>
        </div>
    );
}
