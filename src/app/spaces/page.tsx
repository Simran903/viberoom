import { Page, PageHeader } from "@/components/ui";
import { SpacesDashboard } from "./SpacesDashboard";

export const metadata = { title: "Spaces · VibeRoom" };

export default function SpacesPage() {
    return (
        <Page>
            <PageHeader title="Spaces" subtitle="Jump into a room or start your own." />
            <SpacesDashboard />
        </Page>
    );
}
