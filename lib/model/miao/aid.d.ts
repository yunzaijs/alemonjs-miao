import type { ProfileAvatar } from './enka';
export type AidTable = Record<string, {
    slot: 'e' | 'q' | 't';
    values: number[];
}>;
export declare function teamAid(a: ProfileAvatar, spec: AidTable, attack: number, cd: number, speedBonus?: number, rank?: number): {
    effects: {
        label: string;
        value: string;
    }[];
    notes: string[];
    amp: number;
    atk: number;
    crit: number;
    critDmg: number;
    concert: number;
};
