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
        async jwt({ token, account, profile }) {
            // On first sign-in, persist the provider's user id on the token.
            if (account && profile) {
                token.id = account.providerAccountId;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id as string;
            }
            return session;
        },
        async signIn({ user }) {
            if (!user.email) return false;
            await db.user.upsert({
                where: { email: user.email },
                update: { name: user.name },
                create: { email: user.email, name: user.name, provider: "Google" }
            })
            return true;
        }
    },
};

/** Read the current session in Server Components, Route Handlers and Server Actions. */
export function auth() {
    return getServerSession(authOptions);
}
