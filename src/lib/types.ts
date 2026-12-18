// Shapes of the JSON your route handlers return. Dates arrive as ISO strings.

export type StreamType = "Youtube" | "Spotify";
export type UserRef = { id: string; name: string | null };

export type Me = { id: string; email: string; name: string | null; provider: "Google" | "Credentials" };

// GET /api/spaces
export type SpaceListItem = {
    id: string;
    name: string;
    isActive: boolean;
    _count: { streams: number };
    host: UserRef;
};

// GET /api/spaces/[spaceId]
export type SpaceDetail = {
    id: string;
    name: string;
    isActive: boolean;
    host: UserRef;
    currentStream: {
        stream: { id: string; type: StreamType; title: string; extractedId: string; bigImg: string } | null;
    } | null;
    _count: { streams: number };
};

// GET /api/spaces/[spaceId]/streams
export type QueueStream = {
    id: string;
    type: StreamType;
    url: string;
    extractedId: string;
    title: string;
    smallImg: string;
    bigImg: string;
    createAt: string;
    addedByUser: UserRef;
    upvoteCount: number;
    hasUpvoted: boolean;
};

// GET /api/spaces/[spaceId]/current  and  POST /api/spaces/[spaceId]/next
export type CurrentStream = {
    id: string;
    type: StreamType;
    url: string;
    extractedId: string;
    title: string;
    smallImg: string;
    bigImg: string;
    playedTs: string | null;
    addedByUser?: UserRef; // only /current includes it
};

// GET /api/spaces/[spaceId]/history
export type HistoryStream = {
    id: string;
    type: StreamType;
    url: string;
    extractedId: string;
    title: string;
    smallImg: string;
    playedTs: string | null;
    addedByUser: UserRef;
    upvoteCount: number;
};

// GET /api/users/me/streams
export type MyStream = {
    id: string;
    type: StreamType;
    url: string;
    extractedId: string;
    title: string;
    smallImg: string;
    bigImg: string;
    active: boolean;
    played: boolean;
    createAt: string;
    space: { id: string; name: string } | null;
    _count: { upvotes: number };
};
