import { Suspense } from "react";
import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";
import { CurrentNavLinks, NavLinks } from "@/components/NavLinks";
import { LogoMark } from "@/components/ui";

export function Nav() {
    return (
        // Floating glass bar: fixed above the page, so content scrolls underneath and shows through the blur
        <header className="pointer-events-none fixed inset-x-0 top-4 z-30 px-4">
            <nav className="pointer-events-auto relative mx-auto flex h-14 max-w-5xl items-center gap-3 overflow-hidden rounded-full border border-text-50/10 bg-background-900/40 pl-3 pr-2 shadow-[0_8px_32px_-8px_rgb(0_0_0/0.7)] backdrop-blur-xl backdrop-saturate-150 sm:gap-6">
                <Link href="/" aria-label="VibeRoom home" className="group flex items-center gap-2 text-xl font-bold tracking-tight">
                    <LogoMark />
                    <span className="hidden sm:inline">
                        Vibe<span className="text-primary-300">Room</span>
                    </span>
                </Link>

                {/* Reading the current page needs a boundary; until then the links show without a highlight */}
                <Suspense fallback={<NavLinks currentPath={null} />}>
                    <CurrentNavLinks />
                </Suspense>

                <div className="ml-auto">
                    <AuthButton />
                </div>

                {/* Track progress: fills as you scroll the page */}
                <div className="scroll-progress absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-primary-300 via-accent-300 to-secondary-300" />
            </nav>
        </header>
    );
}
