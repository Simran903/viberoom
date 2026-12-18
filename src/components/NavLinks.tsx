"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Equalizer } from "@/components/ui";

const tracks = [
    { href: "/spaces", label: "Spaces" },
    { href: "/me", label: "My songs" },
];

/** The nav links, styled like a tracklist. The current page shows a bouncing equalizer. */
export function NavLinks({ currentPath }: { currentPath: string | null }) {
    return (
        <ol className="flex items-center gap-1 text-sm sm:gap-2">
            {tracks.map((track, i) => {
                const playing = currentPath?.startsWith(track.href) ?? false;
                return (
                    <li key={track.href}>
                        <Link
                            href={track.href}
                            aria-current={playing ? "page" : undefined}
                            className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition-colors ${playing
                                ? "bg-text-50/10 text-text-50"
                                : "text-text-300 hover:bg-text-50/5 hover:text-text-50"}`}
                        >
                            {playing
                                ? <Equalizer className="text-accent-300" />
                                : <span className="hidden tabular-nums text-text-600 sm:inline">{String(i + 1).padStart(2, "0")}</span>}
                            {track.label}
                        </Link>
                    </li>
                );
            })}
        </ol>
    );
}

/** NavLinks that knows the current page. Needs a <Suspense> around it. */
export function CurrentNavLinks() {
    return <NavLinks currentPath={usePathname()} />;
}
