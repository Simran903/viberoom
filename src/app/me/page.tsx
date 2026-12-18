import { Page, PageHeader } from "@/components/ui";
import { MyStreams } from "./MyStreams";

export const metadata = { title: "My songs · VibeRoom" };

export default function MePage() {
    return (
        <Page>
            <PageHeader title="My songs" subtitle="Everything you've added, across all spaces." />
            <div className="max-w-3xl">
                <MyStreams />
            </div>
        </Page>
    );
}
