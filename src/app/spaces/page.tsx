import { SpacesDashboard } from "./SpacesDashboard";

export const metadata = { title: "Spaces · VibeRoom" };

export default function SpacesPage() {
    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
            <SpacesDashboard />
        </main>
    );
}
