import type { ProfileAvatar } from './enka';
export declare const abundanceIds: Set<number>;
export declare function abundanceState(a: ProfileAvatar, rank: number, enhanced: boolean): {
    title: string;
    extra: string;
    lines: {
        label: string;
        value: string;
    }[];
    notes: string[];
    bonus: number;
    attack: number;
    lowBonus: number;
    lowLabel: string | undefined;
    penetration: number;
} | undefined;
