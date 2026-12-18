import Link from "next/link";
import type { StreamType } from "@/lib/types";

// From Uiverse.io by cssbuttons-io - https://uiverse.io/cssbuttons-io/nice-walrus-6
// MIT License, Copyright (c) cssbuttons-io (cssbuttons.io)
// The styles are in globals.css (.gooey-button).

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "accent" | "danger";
    size?: "normal" | "small";
    /** Keep the button filled, e.g. the selected tab */
    active?: boolean;
};

export function Button({ variant = "primary", size = "normal", active = false, className = "", children, ...props }: ButtonProps) {
    let classes = "gooey-button";
    if (variant !== "primary") classes += ` gooey-button--${variant}`;
    if (size === "small") classes += " gooey-button--small";
    if (active) classes += " gooey-button--active";

    return (
        <button {...props} className={`${classes} ${className}`}>
            {children}
            <GooeyBlobs />
        </button>
    );
}

/** The three blobs that fill a .gooey-button on hover. */
export function GooeyBlobs() {
    return (
        <span className="gooey-button__blobs">
            <span />
            <span />
            <span />
        </span>
    );
}

/** SVG filter that melts the blobs together. Render once per page. */
export function GooeyFilter() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" version="1.1" className="block h-0 w-0" aria-hidden>
            <defs>
                <filter id="gooey-filter">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
                    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
                    <feBlend in="SourceGraphic" in2="goo" />
                </filter>
            </defs>
        </svg>
    );
}

/** Every page uses this, so all pages line up with the nav. */
export function Page({ children }: { children: React.ReactNode }) {
    return <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-10 pt-28">{children}</main>;
}

type PageHeaderProps = {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    backHref?: string;
    backLabel?: string;
};

export function PageHeader({ title, subtitle, backHref, backLabel }: PageHeaderProps) {
    return (
        <header className="mb-8">
            {backHref && (
                <Link href={backHref} className="mb-3 inline-block text-sm text-text-400 hover:text-text-200">
                    ← {backLabel}
                </Link>
            )}
            <h1 className="text-3xl font-bold leading-tight">{title}</h1>
            {subtitle && <p className="mt-2 text-text-300">{subtitle}</p>}
        </header>
    );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
    return <section className={`rounded-2xl border border-background-800 bg-background-900 p-6 ${className}`}>{children}</section>;
}

/** Title row for a card that holds a list. Put the list right after it. */
export function ListHeader({ title, count }: { title: string; count?: string }) {
    return (
        <div className="flex items-baseline justify-between px-6 pb-4 pt-6">
            <h2 className="font-bold">{title}</h2>
            {count && <span className="text-sm text-text-400">{count}</span>}
        </div>
    );
}

export function Input({ className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            className={`w-full rounded-lg border border-background-800 bg-background-950 px-3 py-2.5 text-sm outline-none placeholder:text-text-600 focus:border-accent-400 disabled:opacity-50 ${className}`}
        />
    );
}

export function ErrorText({ children }: { children: React.ReactNode }) {
    if (!children) return null;
    return <p className="text-sm text-red-400">{children}</p>;
}

export function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-lg bg-background-800 ${className}`} />;
}

export function TypeBadge({ type }: { type: StreamType }) {
    if (type === "Youtube") {
        return <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-sm font-bold uppercase text-red-300">YouTube</span>;
    }
    return <span className="rounded bg-green-500/15 px-1.5 py-0.5 text-sm font-bold uppercase text-green-300">Spotify</span>;
}

export function Thumb({ src, className = "h-12 w-20" }: { src: string; className?: string }) {
    if (!src) {
        return <div className={`flex shrink-0 items-center justify-center rounded-md bg-background-800 text-text-400 ${className}`}>♫</div>;
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={`shrink-0 rounded-md object-cover ${className}`} />;
}

export function timeAgo(date: string | null) {
    if (!date) return "";
    const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
    return `${Math.floor(minutes / (60 * 24))} d ago`;
}

export function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Something went wrong";
}

/** Four bouncing bars, like a music player. Takes the text color. */
export function Equalizer({ className = "" }: { className?: string }) {
    return (
        <span className={`inline-flex h-3 items-end gap-0.5 ${className}`} aria-hidden>
            {[0, 1, 2, 3].map((i) => (
                <span
                    key={i}
                    className="w-0.5 animate-eq rounded-full bg-current"
                    style={{ animationDelay: `${i * -0.2}s`, animationDuration: `${0.7 + i * 0.15}s` }}
                />
            ))}
        </span>
    );
}

/**
 * The VibeRoom logo: a happy little face wearing headphones.
 * While its parent `group` is hovered, it bobs its head and a music note floats up.
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden className={`shrink-0 overflow-visible ${className}`}>
            <g className="origin-[16px_26px] group-hover:animate-bob">
                {/* Headband */}
                <path d="M7 16a9 9 0 0 1 18 0" stroke="var(--color-accent-300)" strokeWidth="2.5" strokeLinecap="round" />
                {/* Face */}
                <circle cx="16" cy="18.5" r="8.5" fill="var(--color-primary-200)" />
                {/* Ear cups */}
                <rect x="4" y="14.5" width="5" height="9" rx="2.5" fill="var(--color-accent-400)" />
                <rect x="23" y="14.5" width="5" height="9" rx="2.5" fill="var(--color-accent-400)" />
                {/* Happy closed eyes */}
                <path d="M12 18q1.3-1.6 2.6 0M17.4 18q1.3-1.6 2.6 0" stroke="var(--color-background-950)" strokeWidth="1.4" strokeLinecap="round" />
                {/* Smile */}
                <path d="M13.6 21.2q2.4 2.2 4.8 0" stroke="var(--color-background-950)" strokeWidth="1.4" strokeLinecap="round" />
                {/* Blushing cheeks */}
                <circle cx="11.6" cy="20.6" r="1.1" fill="var(--color-accent-400)" opacity="0.6" />
                <circle cx="20.4" cy="20.6" r="1.1" fill="var(--color-accent-400)" opacity="0.6" />
            </g>
            {/* Music note, only visible on hover */}
            <g className="opacity-0 group-hover:animate-note">
                <path d="M27 3.5v6" stroke="var(--color-primary-300)" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M27 3.5l3 -1v2.2l-3 1" fill="var(--color-primary-300)" />
                <circle cx="25.8" cy="9.7" r="1.5" fill="var(--color-primary-300)" />
            </g>
        </svg>
    );
}
