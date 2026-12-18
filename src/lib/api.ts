import axios from "axios";
import type {
    CurrentStream, HistoryStream, Me, MyStream, QueueStream, SpaceDetail, SpaceListItem,
} from "@/lib/types";

export class ApiError extends Error {
    constructor(message: string, public status: number) {
        super(message);
    }
}

const api = axios.create({ baseURL: "/api" });

// Our routes return { error: "..." } when something fails
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const message = err.response?.data?.error ?? "Something went wrong";
        const status = err.response?.status ?? 0;
        return Promise.reject(new ApiError(message, status));
    },
);

// Users

export async function getMe() {
    const res = await api.get("/users/me");
    return res.data as Me;
}

export async function listMyStreams() {
    const res = await api.get("/users/me/streams");
    return res.data.streams as MyStream[];
}

// Spaces

export async function listSpaces(mine: boolean) {
    const res = await api.get("/spaces", { params: { mine } });
    return res.data.spaces as SpaceListItem[];
}

export async function createSpace(name: string) {
    const res = await api.post("/spaces", { name });
    return res.data.space as { id: string; name: string };
}

export async function getSpace(spaceId: string) {
    const res = await api.get(`/spaces/${spaceId}`);
    return res.data.space as SpaceDetail;
}

export async function updateSpace(spaceId: string, changes: { name?: string; isActive?: boolean }) {
    await api.patch(`/spaces/${spaceId}`, changes);
}

export async function deleteSpace(spaceId: string) {
    await api.delete(`/spaces/${spaceId}`);
}

// Queue

export async function listQueue(spaceId: string) {
    const res = await api.get(`/spaces/${spaceId}/streams`);
    return res.data.streams as QueueStream[];
}

export async function addStream(spaceId: string, url: string) {
    await api.post(`/spaces/${spaceId}/streams`, { url });
}

export async function clearQueue(spaceId: string) {
    const res = await api.delete(`/spaces/${spaceId}/streams`);
    return res.data.deleted as number;
}

export async function deleteStream(streamId: string) {
    await api.delete(`/streams/${streamId}`);
}

export async function upvote(streamId: string) {
    await api.post(`/streams/${streamId}/upvote`);
}

export async function removeUpvote(streamId: string) {
    await api.delete(`/streams/${streamId}/upvote`);
}

// Playback

export async function getCurrent(spaceId: string) {
    const res = await api.get(`/spaces/${spaceId}/current`);
    return res.data.stream as CurrentStream | null;
}

export async function playNext(spaceId: string) {
    await api.post(`/spaces/${spaceId}/next`);
}

export async function stopCurrent(spaceId: string) {
    await api.delete(`/spaces/${spaceId}/current`);
}

export async function listHistory(spaceId: string) {
    const res = await api.get(`/spaces/${spaceId}/history`);
    return res.data.streams as HistoryStream[];
}
