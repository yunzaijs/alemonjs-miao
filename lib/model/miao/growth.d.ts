type Cost = {
    id: string;
    num: number;
};
export type TraceNode = {
    anchor: string;
    levels: {
        promotion: number;
        materials: Cost[];
    }[];
};
type Row = {
    name: string;
    icon?: string;
    counts: number[];
    series: boolean;
};
export declare const gsCaps: number[];
export declare const talentPhase: number[];
export declare function traceNodes(raw: {
    id?: string | number;
    skill_tree?: Record<string, TraceNode>;
} | null): Map<string, TraceNode>;
export declare function growth(game: 'gs' | 'sr', name: string, args: string, ascension?: boolean): string | {
    game: "gs" | "sr";
    name: string;
    labels: string[];
    promotionOnly: boolean;
    missingTraces: boolean;
    extraLabels: string[];
    stageRange: boolean;
    traceScope: string;
    from: number[];
    to: number[];
    exp: number;
    books: number;
    totalMora: number;
    money: number;
    rows: Row[];
    materialCounts: Record<string, number>;
    gear: number[];
    promoted: boolean[];
};
export type Growth = Exclude<ReturnType<typeof growth>, string>;
export {};
