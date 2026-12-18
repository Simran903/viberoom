import type { StreamType } from "@/lib/types";

const buttonStyles = {
    primary: "bg-violet-500 text-white hover:bg-violet-400",
    secondary: "border border-white/15 bg-white/5 hover:bg-white/10",
    danger: "border border-red-500/40 text-red-300 hover:bg-red-500/15",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: keyof typeof buttonStyles;
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
    return (
        <button
            {...props}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${buttonStyles[variant]} ${className}`}
        />
    );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
    return <section className={`rounded-2xl border border-white/10 bg-white/[0.03] p-5 ${className}`}>{children}</section>;
}

export function ErrorText({ children }: { children: React.ReactNode }) {
    if (!children) return null;
    return <p className="text-sm text-red-400">{children}</p>;
}

export function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-lg bg-white/5 ${className}`} />;
}

export function TypeBadge({ type }: { type: StreamType }) {
    if (type === "Youtube") {
        return <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-300">YouTube</span>;
    }
    return <span className="rounded bg-green-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-green-300">Spotify</span>;
}

export function Thumb({ src, className = "h-12 w-20" }: { src: string; className?: string }) {
    if (!src) {
        return <div className={`flex shrink-0 items-center justify-center rounded-md bg-white/5 text-zinc-500 ${className}`}>♫</div>;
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
