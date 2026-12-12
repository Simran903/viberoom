import { Suspense } from "react";
import { AuthButton } from "@/components/AuthButton";
import { auth } from "@/lib/auth";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">VibeRoom</h1>
      {/* Reading the session is request-time data, so it streams in behind a boundary. */}
      <Suspense fallback={<p className="text-gray-400">&nbsp;</p>}>
        <Greeting />
      </Suspense>
      <AuthButton />
    </main>
  );
}

async function Greeting() {
  const session = await auth();
  return (
    <p className="text-gray-600">
      {session ? `Welcome back, ${session.user.name ?? "friend"}!` : "Sign in to get started."}
    </p>
  );
}
