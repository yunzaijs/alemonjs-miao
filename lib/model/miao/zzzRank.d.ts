export declare const modes: {
    readonly defense: readonly ["式舆", "得分优先，同分比较评级"];
    readonly assault: readonly ["危局", "星数优先，同星比较得分"];
    readonly hard: readonly ["绝境", "高难关卡得分合计"];
    readonly holo: readonly ["拟境", "星数优先，再比用时、无伤次数"];
    readonly front: readonly ["临界推演", "按结算总分排列"];
    readonly curtain: readonly ["启幕编演", "按本期总分排列"];
    readonly tower1: readonly ["爬塔S1", "按最高层数排列"];
    readonly tower2: readonly ["爬塔S2", "层数优先，再比 MVP 次数"];
    readonly tower3: readonly ["爬塔S3", "依次比较积分、层数、MVP 次数"];
    readonly tower4: readonly ["爬塔S4", "依次比较积分、层数、MVP 次数"];
};
export type Mode = keyof typeof modes;
export declare function modeOf(text: string): Mode | undefined;
type Data = {
    uid: string;
    mode: Mode;
    start: number;
    end: number;
    score?: number;
    rating?: string;
    stars?: number;
    elapsed?: number;
    flawless?: number;
    floor?: number;
    mvp?: number;
};
type Scope = {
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
export type Board = {
    mode: Mode;
    start: number;
    end: number;
    rows: Standing[];
    total: number;
    mine?: Standing;
};
export type Reader = (id: string, mode: Mode) => Promise<Data | undefined>;
export declare function points(d: Data): {
    values: number[];
    label: string;
    detail: string;
} | undefined;
export declare function rankRoom(e: Scope): string | undefined;
export declare function resetZzzRank(e: Scope): Promise<number>;
export declare function zzzBoard(e: Scope, mode: Mode, action: string, read: Reader): Promise<Board | string>;
export {};
