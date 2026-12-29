import { fetchProfile, type ProfileAvatar } from './enka';
type Game = 'gs' | 'sr';
export type Scope = {
    Platform: string;
    BotId?: string;
    UserId: string;
};
declare function summary(a: ProfileAvatar, game: Game): {
    id: number;
    name: string;
    rarity: number;
    stats: Record<string, string>;
};
type Summary = ReturnType<typeof summary>;
export declare function compareProfiles(now: Summary[], base?: Summary[]): {
    status: string;
    changes: string[][];
    id: number;
    name: string;
    rarity: number;
    stats: Record<string, string>;
}[];
export declare const swap = "\nlocal old=redis.call('GET',KEYS[1]) or ''\nif old~=ARGV[1] then return 0 end\nif ARGV[2]=='' then return redis.call('DEL',KEYS[1]) end\nredis.call('SET',KEYS[1],ARGV[2],'EX',2592000)\nreturn 1";
export declare function profileKey(scope: Scope, game: Game, uid: string, kind?: string): string;
export declare function confirmVersion(key: string, raw: string | null, action?: string): string;
export declare function backup(scope: Scope, game: Game, op: string, getUid: () => Promise<string | undefined | null>, page?: number, fetcher?: typeof fetchProfile): Promise<string | {
    readonly missingUid: true;
    confirmation?: undefined;
    uid?: undefined;
    game?: undefined;
    op?: undefined;
    at?: undefined;
    base?: undefined;
    total?: undefined;
    changed?: undefined;
    page?: undefined;
    pages?: undefined;
    rows?: undefined;
} | {
    confirmation: string;
    uid: string;
    readonly missingUid?: undefined;
    game?: undefined;
    op?: undefined;
    at?: undefined;
    base?: undefined;
    total?: undefined;
    changed?: undefined;
    page?: undefined;
    pages?: undefined;
    rows?: undefined;
} | {
    game: Game;
    uid: string;
    op: string;
    at: string;
    base: string | undefined;
    total: number;
    changed: number;
    page: number;
    pages: number;
    rows: {
        status: string;
        changes: string[][];
        id: number;
        name: string;
        rarity: number;
        stats: Record<string, string>;
    }[];
    readonly missingUid?: undefined;
    confirmation?: undefined;
}>;
export type BackupReport = Extract<Awaited<ReturnType<typeof backup>>, {
    rows: unknown[];
}>;
export {};
