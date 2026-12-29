export declare function integer(value: unknown, min: number, max: number): boolean;
export declare function validStats(value: unknown): boolean;
interface Stat {
    field?: string;
    mainPropId?: string;
    appendPropId?: string;
    value?: number;
    statValue?: number;
}
export declare function validPiece(gs: boolean, slot: number, slots: Set<number>, rarity: number, level: number, main: Stat, subs?: Stat[]): boolean;
export {};
