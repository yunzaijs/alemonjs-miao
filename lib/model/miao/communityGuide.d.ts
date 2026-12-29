import { type Entry, loadCollection } from './postCollection';
export declare const collections: readonly [readonly ["新艾利都快讯", 2712859], readonly ["清茶沐沐Kiyotya", 2727116], readonly ["小橙子阿", 2721968], readonly ["猫冬", 2724610], readonly ["月光中心", 2722266], readonly ["苦雪的清心花凉糕Suki", 2723586], readonly ["HoYo青枫", 2716049]];
export declare function parseCollection(posts: Entry[], source: number): {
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
export declare function matchesAgent(title: string, input: string): boolean;
export declare function guidePreferences(platform: string, bot: string, setting?: string, raw?: string, master?: boolean, game?: 'gs' | 'zzz'): Promise<string | {
    source: number;
    limit: number;
}>;
export declare function guides(name: string, source: number, refresh: boolean, page: number, limit?: number, game?: 'gs' | 'zzz'): Promise<{
    preview: {
        icon: string;
    };
    original: string;
    name: string;
    source: number;
    total: number;
    stale: boolean;
    missing: number[];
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
    pages: number;
    page: number;
}>;
export declare function guidePage(name: string, source: number, page: number, limit: number, ids: number[], responses: Awaited<ReturnType<typeof loadCollection>>[], agent?: boolean): {
    preview: {
        icon: string;
    };
    original: string;
    name: string;
    source: number;
    total: number;
    stale: boolean;
    missing: number[];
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
    pages: number;
    page: number;
};
export type GuideData = Awaited<ReturnType<typeof guides>>;
