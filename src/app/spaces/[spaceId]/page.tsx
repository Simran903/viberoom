import { Suspense } from "react";
import { RoomSkeleton } from "./RoomSkeleton";
import { SpaceRoom } from "./SpaceRoom";

export default function SpacePage() {
    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {/* SpaceRoom reads the route param with useParams, which needs a boundary under cacheComponents. */}
            <Suspense fallback={<RoomSkeleton />}>
                <SpaceRoom />
            </Suspense>
        </main>
    );
}
