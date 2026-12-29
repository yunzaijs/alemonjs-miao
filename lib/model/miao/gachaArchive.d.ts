import type { GachaItem } from './gachaLog.js';
type Archive = Record<number, GachaItem[]>;
export declare function sameRecord(a: GachaItem, b: GachaItem): boolean;
export declare function parseArchive(text: string, game: 'gs' | 'sr', uid: string, allowed: number[]): Archive | string;
export declare function exportArchive(pools: Archive, game: 'gs' | 'sr', uid: string, allowed: number[], version: string, now?: number): {
    name: string;
    json: string;
}[];
export {};
