import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";

export function Nav() {
    return (
        <header className="border-b border-background-800">
            <nav className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
                <Link href="/" className="text-xl font-bold">♪ VibeRoom</Link>
                <div className="flex gap-6 text-sm">
                    <Link href="/spaces" className="text-text-300 hover:text-text-50">Spaces</Link>
                    <Link href="/me" className="text-text-300 hover:text-text-50">My songs</Link>
                </div>
                <div className="ml-auto">
                    <AuthButton />
                </div>
            </nav>
        </header>
    );
}
