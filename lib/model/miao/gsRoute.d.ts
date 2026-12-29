import { type ResourceGame, type parsePosts } from './postCollection';
type Post = ReturnType<typeof parsePosts>[number];
export declare function routeMatches(posts: Post[], name: string, character: boolean): {
    source: number;
    title: string;
    author: string;
    url: string;
    date: string;
    time: number;
    images: {
        url: string;
        width: number;
        height: number;
    }[];
}[];
export declare function abyssMatches(posts: Post[], version: string): {
    source: number;
    title: string;
    author: string;
    url: string;
    date: string;
    time: number;
    images: {
        url: string;
        width: number;
        height: number;
    }[];
}[];
export declare function estimateMatches(posts: Post[], version?: string, game?: ResourceGame): {
    source: number;
    title: string;
    author: string;
    url: string;
    date: string;
    time: number;
    images: {
        url: string;
        width: number;
        height: number;
    }[];
}[];
export declare function routeReport(g: Record<string, string>, refresh: boolean, game?: ResourceGame): Promise<{
    preview: {
        icon: string;
    };
    original: string;
    character: boolean;
    hunt: boolean;
    specialty: string | undefined;
    rows: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    }[];
    selected: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    } | undefined;
    missing: boolean;
    pages: number;
    page: number;
    total: number;
    stale: boolean;
    unavailable: number;
    gid: 2;
    path: "ys";
    prefix: "原神";
    currency: "原石";
    name: string;
    abyss: boolean;
    estimate: boolean;
    game: "gs" | "sr" | "zzz" | "bh3";
} | {
    preview: {
        icon: string;
    };
    original: string;
    character: boolean;
    hunt: boolean;
    specialty: string | undefined;
    rows: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    }[];
    selected: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    } | undefined;
    missing: boolean;
    pages: number;
    page: number;
    total: number;
    stale: boolean;
    unavailable: number;
    gid: 6;
    path: "sr";
    prefix: "星铁";
    currency: "星琼";
    name: string;
    abyss: boolean;
    estimate: boolean;
    game: "gs" | "sr" | "zzz" | "bh3";
} | {
    preview: {
        icon: string;
    };
    original: string;
    character: boolean;
    hunt: boolean;
    specialty: string | undefined;
    rows: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    }[];
    selected: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    } | undefined;
    missing: boolean;
    pages: number;
    page: number;
    total: number;
    stale: boolean;
    unavailable: number;
    gid: 8;
    path: "zzz";
    prefix: "绝区零";
    currency: "菲林";
    name: string;
    abyss: boolean;
    estimate: boolean;
    game: "gs" | "sr" | "zzz" | "bh3";
} | {
    preview: {
        icon: string;
    };
    original: string;
    character: boolean;
    hunt: boolean;
    specialty: string | undefined;
    rows: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    }[];
    selected: {
        source: number;
        title: string;
        author: string;
        url: string;
        date: string;
        time: number;
        images: {
            url: string;
            width: number;
            height: number;
        }[];
    } | undefined;
    missing: boolean;
    pages: number;
    page: number;
    total: number;
    stale: boolean;
    unavailable: number;
    gid: 1;
    path: "bh3";
    prefix: "崩三";
    currency: "水晶";
    name: string;
    abyss: boolean;
    estimate: boolean;
    game: "gs" | "sr" | "zzz" | "bh3";
}>;
export type RouteReport = Awaited<ReturnType<typeof routeReport>>;
export {};
