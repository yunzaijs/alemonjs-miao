import { fetchProfile, type ProfileAvatar } from './enka';
type Game = 'gs' | 'sr';
type Scope = {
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
export declare function backup(scope: Scope, game: Game, op: string, getUid: () => Promise<string | undefined | null>, page?: number, fetcher?: typeof fetchProfile): Promise<string | {
    confirmation: string;
    uid: string;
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
    confirmation?: undefined;
}>;
export type BackupReport = Exclude<Awaited<ReturnType<typeof backup>>, string | {
    confirmation: string;
}>;
export {};
