import pools from './../../assets/character/poolHistory.json';
import type { Game } from './roleAlias';
export declare const instant: (value: string) => number;
export type PoolRecord = (typeof pools.gs)[number];
export declare const poolFields: readonly ["char5", "char4", "weapon5", "weapon4"];
export declare function poolName(game: Game, name: string): string;
export declare function poolRecords(game: Game): {
    version: string;
    half: string;
    from: string;
    to: string;
    mix: boolean;
    char5: string[];
    char4: string[];
    weapon5: string[];
    weapon4: string[];
}[];
export declare function firstPool(game: Game): Record<string, string>;
