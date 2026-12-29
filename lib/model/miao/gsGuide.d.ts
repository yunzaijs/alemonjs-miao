import { type Entry } from './postCollection';
export declare const gsSources: readonly [readonly ["西风驿站", readonly [2319292, 2319293, 2319295, 2319296, 2319299, 2319294, 2319298, 642956]], readonly ["原神观测枢", readonly [813033]], readonly ["派蒙喵喵屋", readonly [341284]], readonly ["OH是姜姜呀", readonly [341523]], readonly ["曉K", readonly [1582613]], readonly ["坤易", readonly [22148]], readonly ["婧枫赛赛", readonly [1812949]]];
export declare function gsRole(input: string): import("./characters").CharacterMeta | undefined;
export declare function roleMatches(title: string, name: string): boolean;
export declare function rolePosts(input: Entry[], source: number): Entry[];
export declare function roleSource(source: number, refresh: boolean, input: string): Promise<{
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
    time: number;
} | null>;
