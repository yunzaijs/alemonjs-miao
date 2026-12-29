import type { ProfileAvatar } from './enka';
export type MatrixTable = {
    hp: number[];
    crit: number[];
    reduction: number[];
    recovery: number[];
};
type AttackShield = {
    ratio: number[];
    flat: number[];
};
export type DragonTable = {
    e: AttackShield;
    q: AttackShield;
    t: AttackShield;
    ally: number[];
};
type Line = {
    label: string;
    value: string;
};
export declare function matrixState(a: ProfileAvatar, table: MatrixTable, soul: number): {
    title: string;
    extra: string;
    lines: Line[];
    notes: string[];
    hp: number;
    crit: number;
    cd: number;
};
export declare function dragonState(a: ProfileAvatar, table: DragonTable, soul: number, atk: number, bonus: number, comrade: number): {
    title: string;
    extra: string;
    lines: Line[];
    notes: string[];
    attacks: Line[];
    comrade: number;
};
export type IceTable = {
    tick: number[];
    revive?: number[];
};
export declare function iceState(a: ProfileAvatar, table: IceTable, soul: number, def: number, shieldBonus: number): {
    title: string;
    extra: string;
    lines: Line[];
    notes: string[];
};
export {};
