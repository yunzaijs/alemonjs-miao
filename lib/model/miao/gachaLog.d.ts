export interface GachaItem {
    id: string;
    name: string;
    itemType: string;
    rankType: number;
    gachaType: number;
    time: string;
}
export declare const GS_GACHA_TYPES: Record<number, string>;
export declare const SR_GACHA_TYPES: Record<number, string>;
type Game = 'gs' | 'sr';
type Pools = Record<number, GachaItem[]>;
declare const endpoints: {
    hk4e_cn: string;
    hk4e_global: string;
    hkrpg_cn: string;
    hkrpg_global: string;
};
type Access = {
    game: Game;
    biz: keyof typeof endpoints;
    key: string;
    region: string;
};
export declare function parseGachaLink(text: string): Access | null;
export declare function queryGacha(userId: string, uid: string, game: Game, access?: Access, pool?: number): Promise<{
    pools: Pools;
    notice: string;
}>;
export interface GachaAnalysis {
    gachaType: number;
    gachaTypeName: string;
    totalCount: number;
    fiveStarCount: number;
    fourStarCount: number;
    threeStarCount: number;
    pityCount: number;
    fiveStarAvg: number;
    fiveStarList: {
        name: string;
        count: number;
        time: string;
        itemType?: string;
        faceImg?: string;
        rarity: number;
    }[];
}
export declare function analyzeGacha(items: GachaItem[], gachaType: number, game: string): GachaAnalysis;
type Icon = {
    name: string;
    icon?: string;
};
type Gallery = 'gs' | 'sr' | 'weapon' | 'lightCone';
export declare function prepareGachaArt(analyses: GachaAnalysis[], game: Game, prepare: (items: Icon[], kind: Gallery) => Promise<void>): Promise<void>;
export declare function analyzeAllGacha(pools: Pools, game: Game, pool?: number): {
    analyses: GachaAnalysis[];
    totalCount: number;
    totalFive: number;
    totalFour: number;
};
export {};
