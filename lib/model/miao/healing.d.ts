import type { HealingCone } from './healingCone';
import type { ProfileAvatar } from './enka';
export declare function healing(a: ProfileAvatar, enhanced?: boolean, cone?: HealingCone, soul?: number, effectiveBreak?: number): {
    abundance: {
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
    soul: number;
    heals: {
        value: number;
        before: number | undefined;
        low: number | undefined;
        title: string;
        lv: number;
        ratio: number;
        fixed: number;
        formula: string;
        stat: "fixed" | "hp" | "atk" | "def" | "max";
    }[];
    notes: string[];
    bonus: number;
    attack: number;
    base: "fixed" | "hp" | "atk" | "def" | "max";
    defense: number;
    hp: number;
    enhanced: boolean;
    low: number | undefined;
    cone: {
        name: string;
        affix: number;
        target: boolean;
        label: string;
        slots: string;
        effects: {
            label: string;
            value: string;
        }[];
        vulnerable: number;
        damageBonus: number;
        record: number;
        bonus: number;
        extra: {
            title: string;
            hp: number;
            raw: number;
        }[];
    } | undefined;
    extra: {
        value: number;
        before: number | undefined;
        low: number | undefined;
        title: string;
        hp: number;
        raw: number;
    }[];
    effects: {
        label: string;
        value: string;
    }[];
    records: {
        value: number;
        before: number | undefined;
        low: number | undefined;
        title: string;
        lv: number;
        ratio: number;
        fixed: number;
        formula: string;
        stat: "fixed" | "hp" | "atk" | "def" | "max";
    }[];
} | undefined;
export type HealingReport = NonNullable<ReturnType<typeof healing>>;
