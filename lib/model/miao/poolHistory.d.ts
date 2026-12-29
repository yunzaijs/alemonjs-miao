import { type PoolRecord } from './poolData';
import { type Game, type Alias } from './roleAlias';
export declare function resolveItem(game: Game, term: string, custom: Alias[]): string[];
export declare function historyStatus(rows: PoolRecord[], now?: number): string;
export declare function poolHistory(text: string, custom?: Alias[]): {
    game: "gs" | "sr";
    title: string;
    status: string;
    item: string;
    scope: string;
    full: boolean;
    shown: {
        row: {
            version: string;
            half: string;
            from: string;
            to: string;
            mix: boolean;
            char5: string[];
            char4: string[];
            weapon5: string[];
            weapon4: string[];
        };
        groups: {
            key: "char5" | "char4" | "weapon5" | "weapon4";
            label: string;
            names: string[];
        }[];
    }[];
    actions: [string, string][][];
    intro: string[];
    help: boolean;
    hint: string;
    total: number;
    label: string;
};
export type HistoryView = ReturnType<typeof poolHistory>;
export declare function poolLines(d: HistoryView): string[];
