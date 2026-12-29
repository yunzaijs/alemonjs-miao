export interface GachaItem {
    itemId?: string;
    id: string;
    name: string;
    itemType: string;
    rankType: number;
    gachaType: number;
    time: string;
}
export declare const GS_GACHA_TYPES: Record<number, string>;
export declare const SR_GACHA_TYPES: Record<number, string>;
export declare const ZZZ_GACHA_TYPES: Record<number, string>;
type Game = 'gs' | 'sr' | 'zzz';
export type GachaReader = {
    page: (type: number, cursor: string) => Promise<GachaItem[]>;
    current: () => Promise<boolean>;
};
export type ImportRow = {
    name: string;
    received: number;
    added: number;
    total: number;
};
export type SyncOptions = {
    preview?: boolean;
    full?: boolean;
    archive?: string;
    reader?: GachaReader;
    local?: boolean;
    current?: () => Promise<boolean>;
};
type Pools = Record<number, GachaItem[]>;
declare const endpoints: {
    nap_cn: string;
    nap_global: string;
    hk4e_cn: string;
    hk4e_global: string;
    hkrpg_cn: string;
    hkrpg_global: string;
};
export type Access = {
    game: Game;
    biz: keyof typeof endpoints;
    key: string;
    region: string;
    gachaId?: string;
};
export declare function parseGachaLink(text: string): Access | null;
export declare function queryGacha(userId: string, uid: string, game: Game, access?: Access, pool?: number, options?: SyncOptions): Promise<{
    pools: Pools;
    notice: string;
    receipt?: undefined;
} | {
    pools: Pools;
    receipt: ImportRow[];
    notice: string;
}>;
export interface GachaAnalysis {
    gachaType: number;
    gachaTypeName: string;
    totalCount: number;
    fiveStarCount: number;
    fourStarCount: number;
    threeStarCount: number;
    /** 距上次五星已抽数 */
    pityCount: number;
    /** 平均出金抽数 */
    fiveStarAvg: number;
    samples: number;
    bins: number[];
    best: number;
    pityLabel: string;
    /** 五星列表 (新→旧) */
    fiveStarList: {
        id?: string;
        name: string;
        partial: boolean;
        count: number;
        time: string;
        itemType?: string;
        faceImg?: string;
        rarity: number;
    }[];
}
/** 分析一个卡池的抽卡数据 */
export declare function analyzeGacha(items: GachaItem[], gachaType: number, game: string): GachaAnalysis;
type Icon = {
    name: string;
    icon?: string;
};
type Gallery = Game | 'weapon' | 'lightCone' | 'buddy' | 'wEngine';
export declare function prepareGachaArt(analyses: GachaAnalysis[], game: Game, prepare: (items: Icon[], kind: Gallery) => Promise<void>): Promise<void>;
/** 获取全部卡池的汇总统计 */
export declare function analyzeAllGacha(pools: Pools, game: Game, pool?: number): {
    analyses: GachaAnalysis[];
    totalCount: number;
    totalFive: number;
    totalFour: number;
};
export {};
