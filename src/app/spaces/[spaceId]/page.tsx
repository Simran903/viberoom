import { Suspense } from "react";
import { Page } from "@/components/ui";
import { RoomSkeleton } from "./RoomSkeleton";
import { SpaceRoom } from "./SpaceRoom";

export default function SpacePage() {
    return (
        <Page>
            {/* SpaceRoom reads the route param with useParams, which needs a boundary under cacheComponents. */}
            <Suspense fallback={<RoomSkeleton />}>
                <SpaceRoom />
            </Suspense>
        </Page>
    );
}
