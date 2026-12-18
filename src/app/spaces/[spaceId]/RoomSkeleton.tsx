import { Skeleton } from "@/components/ui";

export function RoomSkeleton() {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-72" />
            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
                <Skeleton className="aspect-video" />
                <Skeleton className="h-96" />
            </div>
        </div>
    );
}
