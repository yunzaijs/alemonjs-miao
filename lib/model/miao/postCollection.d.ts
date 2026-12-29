export declare const resources: {
    readonly gs: {
        readonly gid: 2;
        readonly path: "ys";
        readonly prefix: "原神";
        readonly currency: "原石";
    };
    readonly sr: {
        readonly gid: 6;
        readonly path: "sr";
        readonly prefix: "星铁";
        readonly currency: "星琼";
    };
    readonly zzz: {
        readonly gid: 8;
        readonly path: "zzz";
        readonly prefix: "绝区零";
        readonly currency: "菲林";
    };
    readonly bh3: {
        readonly gid: 1;
        readonly path: "bh3";
        readonly prefix: "崩三";
        readonly currency: "水晶";
    };
};
export type ResourceGame = keyof typeof resources;
type Asset = {
    image_id?: string;
    url: string;
    width: number;
    height: number;
    format: string;
    is_deleted?: boolean;
};
export type Entry = {
    post: {
        subject: string;
        post_id: string;
        structured_content?: string;
        game_id?: number;
        view_type?: number;
        created_at: number;
    };
    user?: {
        nickname: string;
    };
    image_list: Asset[];
};
export declare function parsePosts(posts: Entry[], source: number, game: ResourceGame, author: string): {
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
export declare const ttl: number;
export declare function loadCollection(source: number, refresh: boolean, game: 'gs' | 'zzz' | 'sr', [author, id]: readonly [string, number], transform?: (posts: Entry[], source: number) => Entry[], variant?: 'material-v2'): Promise<{
    time: number;
    posts: {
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
} | null>;
export declare function searchGuide(version: string, refresh: boolean, estimate?: boolean, game?: ResourceGame): Promise<{
    time: number;
    posts: {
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
} | null>;
export declare function postImage(img?: {
    url: string;
    width: number;
    height: number;
}): {
    preview: {
        icon: string;
    };
    original: string;
};
export {};
