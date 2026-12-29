import type { ProfileAvatar } from './enka';
export interface DebuffTable {
    shred?: number[];
    energy?: number[];
    pen?: number[];
    amp?: number[];
    ultAmp?: number[];
    cd?: number[];
}
export declare function nihilityState(a: ProfileAvatar, table: DebuffTable, soul: number): "千冶·刃的结界需要终结技等级，请刷新角色面板。" | {
    title: string;
    extra: string;
    lines: {
        label: string;
        value: string;
    }[];
    notes: string[];
    shred: number;
    amp: number;
    crit: number;
    cd: number;
    pen: number;
    bonus: number;
    ultAmp: number;
    ultPen: number;
    ultBonus: number;
    followBonus: number;
    factor: number;
    dotFactor: number;
};
