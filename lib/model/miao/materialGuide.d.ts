import { type Entry } from './postCollection';
type Game = 'gs' | 'sr';
export declare function materialPosts(game: Game, input: Entry[], source: number): {
    image_list: {
        image_id?: string;
        url: string;
        width: number;
        height: number;
        format: string;
        is_deleted?: boolean;
    }[];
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
}[];
export declare function matchesMaterial(game: Game, name: string, title: string): boolean;
export declare function materialGuides(game: Game, name: string, source: number, refresh: boolean, page: number): Promise<{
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
export {};
