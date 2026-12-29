export type Entry = {
    id: number;
    name: string;
    tags: string[];
    effects?: string[];
    icon: string;
};
export type Channel = 21 | 25 | 18 | 6 | 68 | 252 | 31 | 218 | 5 | 19 | 30 | 45 | 46 | 47 | 65 | 23;
export declare function cached<T>(key: string, ttl: number, loader: () => Promise<T>, local?: boolean): Promise<T | null>;
export declare function request(channel: Channel, id?: number): Promise<any>;
export declare function catalog(channel: Channel): Promise<Entry[]>;
export declare function plainText(html: string): string;
export declare function modernPage(id: number): Promise<any>;
type Drop = {
    name: string;
    icon: string;
};
type Monster = {
    fields: [string, string][];
    drops: Drop[];
    story: string;
};
export declare function monsterInfo(html: string): Monster | null;
export declare function enemy(id: number): Promise<{
    info: Monster | null;
    text: string;
} | null>;
export declare function article(channel: Channel, id: number, local?: boolean): Promise<string | null>;
export declare function syncBooks(channel: 31 | 68): Promise<{
    channel: Channel;
    ok: number;
    total: number;
}>;
export declare function syncEntries(channel: Channel, read: (id: number, local: boolean) => Promise<unknown>): Promise<{
    channel: Channel;
    ok: number;
    total: number;
}>;
export type Piece = {
    slot: string;
    name: string;
    icon: string;
};
export declare function pieces(id: number, sr?: boolean): Promise<Piece[] | null>;
export {};
