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
        hpRatio: number;
        atkRatio: number;
        defExtra: number;
        defRatio: number;
        additional?: boolean;
        masterHit?: boolean;
        memoLabel?: string;
        memoLevel?: number;
        memoPet?: boolean;
        soulOnly?: boolean;
        superBreak?: number;
        trueDamage?: number;
        hitRate: number;
        critDamage: number;
        solo: number;
        baseline: number;
        normal: number;
        critical: number | null;
        dot: boolean;
        trigger?: string;
        triggerSlot?: "e" | "q" | "t";
        contributions?: {
            name: string;
            amount: number;
        }[];
        expected: number;
    };
};
export type DamageInspection = Exclude<ReturnType<typeof inspectDamage>, string>;
export declare function compareVersion(actor: ProfileAvatar, report: DamageReport, team?: ProfileAvatar[]): {
    enhanced: boolean;
    rows: {
        title: string;
        index: number;
        base: number | undefined;
        enhanced: number | undefined;
    }[];
    otherSupport: {
        stacks: number;
        turns: number;
        points: number | undefined;
        label: string;
        crit: number | undefined;
        normal: number | undefined;
        ult: number | undefined;
    } | undefined;
} | undefined;
export type VersionComparison = ReturnType<typeof compareVersion>;
