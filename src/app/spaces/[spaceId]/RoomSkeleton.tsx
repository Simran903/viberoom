import { Skeleton } from "@/components/ui";

export function RoomSkeleton() {
    return (
        <div>
            <Skeleton className="mb-8 h-20 w-80" />
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
                <Skeleton className="aspect-video" />
                <Skeleton className="h-96" />
            </div>
        </div>
    );
}
