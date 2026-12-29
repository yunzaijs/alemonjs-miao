type Row = {
    name: string;
    icon?: string;
    counts: number[];
    series: boolean;
};
export declare const gsCaps: number[];
export declare const talentPhase: number[];
export declare function growth(game: 'gs' | 'sr', name: string, args: string): string | {
    game: "gs" | "sr";
    name: string;
    labels: string[];
    from: number[];
    to: number[];
    exp: number;
    books: number;
    totalMora: number;
    money: number;
    rows: Row[];
    gear: number[];
    promoted: boolean[];
};
export type Growth = Exclude<ReturnType<typeof growth>, string>;
export {};
