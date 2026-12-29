export declare const valid: (v: unknown) => v is number;
export type Scope = {
    Platform?: string;
    BotId?: string;
    GuildId?: string;
    UserId?: string;
    SpaceId?: string;
    IsPrivate?: boolean;
    Target?: {
        BotId?: string;
        scope?: string;
        targetId?: string;
    };
};
type Item = {
    suffix: string;
    values: number[];
    detail: string;
    label: string;
    at: number;
};
export type Standing = Item & {
    rank: number;
    mine: boolean;
};
export type GroupBoard<M> = {
    mode: M;
    start: number;
    end: number;
    rows: Standing[];
    total: number;
    mine?: Standing;
};
export declare function rankRoom(e: Scope): string | undefined;
export declare function resetBoard(e: Scope, game: string, modes: object): Promise<number>;
type Entry<M> = {
    mode: M;
    uid: string;
    start: number;
    end: number;
};
export declare function runBoard<M extends string, D extends Entry<M>>(e: Scope, mode: M, action: string, read: (id: string, mode: M) => Promise<D | undefined>, points: (data: D) => Pick<Item, 'values' | 'label' | 'detail'> | undefined, game: 'gs' | 'zzz'): Promise<GroupBoard<M> | string>;
export {};
