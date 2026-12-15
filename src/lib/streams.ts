import z from "zod";

export type StreamSource = { type: "Youtube" | "Spotify"; extractedId: string };
export type StreamMeta = { title: string; smallImg: string; bigImg: string };

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;

export function parseStreamUrl(raw: string): StreamSource | null {
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        return null;
    }

    const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
    const parts = url.pathname.split("/").filter(Boolean);

    // youtube.com/watch?v=ID · youtu.be/ID · youtube.com/shorts/ID · /embed/ID · /live/ID
    if (host === "youtube.com" || host === "youtu.be") {
        let id: string | null = null;
        if (host === "youtu.be") id = parts[0];
        else if (url.pathname === "/watch") id = url.searchParams.get("v");
        else if (["shorts", "embed", "live"].includes(parts[0])) id = parts[1];
        return id && YT_ID.test(id) ? { type: "Youtube", extractedId: id } : null;
    }

    // open.spotify.com/track/ID  (also /intl-xx/track/ID)
    if (host === "open.spotify.com") {
        const id = parts[parts.indexOf("track") + 1];
        return parts.includes("track") && SPOTIFY_ID.test(id ?? "")
            ? { type: "Spotify", extractedId: id }
            : null;
    }

    return null;

}

const OEmbedSchema = z.object({
    title: z.string(),
    thumbnail_url: z.string().optional(),
});

export async function fetchStreamMeta({ type, extractedId }: StreamSource): Promise<StreamMeta | null> {
    const pageUrl =
        type === "Youtube"
            ? `https://www.youtube.com/watch?v=${extractedId}`
            : `https://open.spotify.com/track/${extractedId}`;
    const endpoint =
        type === "Youtube" ? "https://www.youtube.com/oembed" : "https://open.spotify.com/oembed";

    try {
        const res = await fetch(`${endpoint}?url=${encodeURIComponent(pageUrl)}&format=json`, {
            signal: AbortSignal.timeout(5000), // don't hang the request if the service is slow
        });
        if (!res.ok) return null;

        const data = OEmbedSchema.safeParse(await res.json());
        if (!data.success) return null;

        if (type === "Youtube") {
            return {
                title: data.data.title,
                smallImg: `https://i.ytimg.com/vi/${extractedId}/mqdefault.jpg`, // 320×180
                bigImg: `https://i.ytimg.com/vi/${extractedId}/hqdefault.jpg`,   // 480×360
            };
        }
        const thumb = data.data.thumbnail_url ?? "";
        return { title: data.data.title, smallImg: thumb, bigImg: thumb };
    } catch {
        return null;
    }
}