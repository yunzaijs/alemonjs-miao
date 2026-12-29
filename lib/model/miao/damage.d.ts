import type { ProfileAvatar, TalentData } from './enka';
export declare const defaultEnemy = 90;
export interface SkillTable {
    character?: string;
    ids: number[];
    stateRates?: number[];
    vulnerability?: number[];
    stackAmp?: number[];
    ultimateAmp?: number[];
    skills: {
        slot: keyof TalentData | 't';
        title: string;
        bonus: string;
        dot?: boolean;
        layers?: number;
        naturalIgnore?: number;
        follow?: boolean;
        selfBonus?: number[];
        debt?: number[];
        ultRate?: number[];
        ultCd?: number[];
        detonate?: {
            slot: 'e' | 'q';
            rates: number[];
        };
        rates: number[];
    }[];
}
export declare const hasDamageTable: (id: number) => boolean;
export declare function stances(id: number, cons?: number): string[];
export declare function weaponBonus(weapon: ProfileAvatar['weapon']): {
    a: number;
    e: number;
    q: number;
    normal: number;
    charged: number;
    qCrit: number;
    description: string;
};
export declare function damage(game: 'gs' | 'sr', avatar: ProfileAvatar, stance?: string, team?: string, teammates?: ProfileAvatar[], enemy?: number): string | {
    game: "gs" | "sr";
    totals: {
        index: number;
        title: string;
        expected: number;
    }[];
    allies: {
        label: string;
        value: number;
        level: number;
        atk: number;
        amp?: {
            all: number;
            dot: number;
            ultimate: number;
            label: string;
        };
    }[];
    ampTotals: {
        direct: number;
        dot: number;
        ultimate: number;
    } | undefined;
    team: string;
    resistFactor: number;
    notes: string[];
    stance: string;
    reaction: string | undefined;
    multiplier: number;
    butterfly: boolean;
    atk: number;
    crit: number;
    cd: number;
    coneMode: boolean;
    rows: {
        slot: keyof TalentData | "t";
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
    }[];
    level: number;
    resist: number;
    defense: number;
};
export type DamageReport = Exclude<ReturnType<typeof damage>, string>;
