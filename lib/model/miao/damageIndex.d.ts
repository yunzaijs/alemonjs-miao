import { type DamageReport } from './damage.js';
import type { ProfileAvatar } from './enka.js';
export declare function inspectDamage(actor: ProfileAvatar, report: DamageReport, index: number, team?: ProfileAvatar[]): string | {
    attrs: {
        key: string;
        label: string;
        step: number;
        delta: number;
        flat: boolean;
    }[];
    matrix: ({
        expected: number;
        delta: number;
    } | null)[][];
    summary: string;
    best: {
        from: string;
        to: string;
        expected: number;
        delta: number;
    };
    index: number;
    skill: {
        slot: keyof import("./enka.js").TalentData | "t";
        title: string;
        lv: number;
        ratio: number;
        bonus: number;
        effectiveDefense: number;
        vulnerability: number;
        hitRate: number;
        critDamage: number;
        solo: number;
        baseline: number;
        normal: number;
        critical: number | null;
        dot: boolean;
        trigger?: string;
        contributions?: {
            name: string;
            amount: number;
        }[];
        expected: number;
    };
};
export type DamageInspection = Exclude<ReturnType<typeof inspectDamage>, string>;
