export interface AbyssRankItem {
    name: string;
    star?: number;
    collection?: number | string;
    use_rate: number;
    own_rate?: number;
    rank_class: string;
}
export interface AbyssRankResult {
    title: string;
    version: string;
    update: string;
    data: AbyssRankItem[];
}
export interface ConsStatItem {
    name: string;
    star?: number;
    hold_rate: number;
    cons: number[];
    avg_cons?: number;
}
export interface ConsStatResult {
    title: string;
    version: string;
    update: string;
    data: ConsStatItem[];
}
interface RankResponse extends AbyssRankResult {
    has_list?: AbyssRankItem[];
    last_update?: string;
}
export declare function normalizeRank(raw: RankResponse | null): AbyssRankResult | null;
export declare function getAbyssRank(mode?: 'abyss' | 'hard'): Promise<AbyssRankResult | null>;
export declare function getConsStat(): Promise<ConsStatResult | null>;
export {};
