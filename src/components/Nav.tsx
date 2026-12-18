import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";

export function Nav() {
    return (
        <nav className="flex h-14 items-center gap-6 border-b border-white/10 px-6">
            <Link href="/" className="font-semibold">♪ VibeRoom</Link>
            <Link href="/spaces" className="text-sm text-zinc-400 hover:text-white">Spaces</Link>
            <Link href="/me" className="text-sm text-zinc-400 hover:text-white">My songs</Link>
            <div className="ml-auto">
                <AuthButton />
            </div>
        </nav>
    );
}
