import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { db } from "@/src/prisma/db";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        }),
    ],
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "jwt",
        maxAge: 90 * 24 * 60 * 60,   // 90 days
        updateAge: 24 * 60 * 60,     // refresh the expiry at most once a day
    },
    callbacks: {
        async jwt({ token, account }) {
            // `account` is only set on sign-in: create/update the user once
            // and keep our database id on the token.
            if (account && token.email) {
                const user = await db.user.upsert({
                    where: { email: token.email },
                    update: { name: token.name },
                    create: { email: token.email, name: token.name, provider: "Google" },
                    select: { id: true },
                });
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id;
            }
            return session;
        },
        async signIn({ user }) {
            return !!user.email;
        }
    },
};

/** Read the current session in Server Components, Route Handlers and Server Actions. */
export function auth() {
    return getServerSession(authOptions);
}
