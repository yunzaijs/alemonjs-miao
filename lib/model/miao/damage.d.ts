import { type MemoryTable } from './memorySouls';
import { type StudyTable } from './study';
import { type DestructionTable } from './destruction';
import { type DebuffTable } from './nihility';
import { type IceTable, type MatrixTable, type DragonTable } from './protection';
import type { ProfileAvatar, TalentData } from './enka';
import { type AidTable } from './aid';
import { type WeaknessSpec } from './weakness';
export declare const defaultEnemy = 90;
export declare function minimumSoulRank(id: number, master?: string): 1 | 2 | 4 | 6;
export declare function hasSoulScenario(id: number): boolean;
export interface SkillTable {
    character?: string;
    joy?: {
        teamTruth?: number[];
        skillId?: number;
        alternate?: {
            title: string;
            area: number[];
            bounce: number[];
            heat: number[];
        };
        title: string;
        hits: number;
        team?: number[][];
        energy?: number;
        area: number[];
        bounce: number[];
    };
    enhanced?: SkillTable & {
        proId: number;
    };
    burn?: number[];
    burnSpeed?: number[];
    yukong?: {
        attack: number[];
        rate: number[];
        cd: number[];
    };
    sparkle?: {
        cd: number[];
        flat: number[];
        layer: number[];
        extra: number[];
    };
    study?: StudyTable;
    destruction?: DestructionTable;
    debuff?: DebuffTable;
    matrix?: MatrixTable;
    iceGuard?: IceTable;
    dragon?: DragonTable;
    hpOnly?: boolean;
    defOnly?: boolean;
    memory?: MemoryTable;
    aid?: AidTable;
    trailAttack?: number[];
    masterRates?: number[];
    masterSpeed?: number[];
    huntBoost?: number[];
    shield?: {
        slot: 'e' | 'q' | 't';
        title: string;
        rates: number[];
        fixed: number[];
        stack: boolean;
    };
    hellscape?: number[];
    transCrit?: number[];
    transBoost?: number[];
    lowHeal?: number[];
    heals?: {
        title: string;
        delayed?: boolean;
        stat?: 'hp' | 'atk' | 'def' | 'fixed' | 'max';
        slot: 'e' | 't' | 'q';
        rates: number[];
        fixed: number[];
    }[];
    shred?: number[];
    weakness?: WeaknessSpec;
    dahlia?: number[];
    fox?: number[];
    breakBuff?: number[];
    resDown?: number[];
    ids: number[];
    tiles?: {
        bonus: number[];
        attack: number[];
    };
    shockHit?: number[];
    pawn?: number[];
    debtor?: number[];
    hookSkill?: number[];
    claraBoost?: number[];
    huntFinal?: number[];
    huntSlow?: number[];
    huntSpeed?: number[];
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
        hpRates?: number[];
        lost?: number[];
        hell?: boolean;
        trans?: boolean;
        additional?: boolean;
        masterHit?: boolean;
        memoLabel?: string;
        memoLevel?: number;
        memoPet?: boolean;
        soulOnly?: boolean;
        combustionBasic?: boolean;
        tiles?: boolean;
        counterLevel?: boolean;
        toughness?: number;
        breakUnits?: number;
        cipher?: 'primary' | 'adjacent';
        naturalIgnore?: number;
        follow?: boolean;
        requiresSpark?: boolean;
        concerto?: boolean;
        form?: 'core' | 'vendetta' | 'blood' | 'plain' | 'first' | 'second' | 'third' | 'wave' | 'treasure' | 'rain' | 'khaslana' | 'counter' | 'meteor' | 'finish';
        side?: boolean;
        action?: string;
        assist?: boolean;
        spiritHit?: boolean;
        focus?: boolean;
        dragon?: boolean;
        spirit?: boolean;
        soulDef?: number;
        defRates?: number[];
        huntHits?: number;
        afterUlt?: boolean;
        highToughness?: boolean;
        selfBonus?: number[];
        debt?: number[];
        ultRate?: number[];
        ultCd?: number[];
        detonate?: {
            slot: 'e' | 'q' | 't';
            rates: number[];
        };
        rates: number[];
    }[];
}
export declare const hasEnhancedTable: (id: number) => boolean;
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
export declare function damage(game: 'gs' | 'sr', avatar: ProfileAvatar, stance?: string, team?: string, teammates?: ProfileAvatar[], enemy?: number, cipher?: {
    value: number;
    targets: number;
    kind?: 'aha';
}, comrade?: number, accumulated?: number, master?: string): string | {
    game: "gs" | "sr";
    cipher: {
        value: number;
        targets: number;
        kind?: "aha";
    } | undefined;
    accumulated: number | undefined;
    master: string | undefined;
    ice: {
        title: string;
        extra: string;
        lines: {
            label: string;
            value: string;
        }[];
        notes: string[];
    } | undefined;
    dragon: {
        title: string;
        extra: string;
        lines: {
            label: string;
            value: string;
        }[];
        notes: string[];
        attacks: {
            label: string;
            value: string;
        }[];
        comrade: number;
    } | undefined;
    matrix: {
        title: string;
        extra: string;
        lines: {
            label: string;
            value: string;
        }[];
        notes: string[];
        hp: number;
        crit: number;
        cd: number;
    } | undefined;
    comrade: number | undefined;
    yukong: {
        attack: number;
        rate: number;
        cd: number;
    } | undefined;
    joyBase: number;
    elation: {
        label: string;
        value: string;
    }[] | undefined;
    destruction: {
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
    } | {
        title: string;
        extra: string;
        lines: {
            label: string;
            value: string;
        }[];
    } | undefined;
    debuff: {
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
    } | undefined;
    aid: {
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
    } | undefined;
    harmony: {
        label: string;
        value: string;
    }[] | undefined;
    support: {
        stacks: number;
        turns: number;
        points: number | undefined;
        label: string;
        crit: number | undefined;
        normal: number | undefined;
        ult: number | undefined;
    } | undefined;
    loom: {
        planar: number;
        total: number;
        ignore: number;
        measured: number | undefined;
    } | undefined;
    weakness: {
        targets: number[];
        rows: {
            label: string;
            amounts: number[];
        }[];
        sets: {
            cavalry: boolean;
            planar: number | undefined;
            planarName: string | undefined;
        } | undefined;
        ignore: number;
        extra: number;
        base: number;
        critScale: number;
        planar: number;
        total: number;
        measured: number | undefined;
    } | undefined;
    weakBase: {
        targets: number[];
        rows: {
            label: string;
            amounts: number[];
        }[];
        sets: {
            cavalry: boolean;
            planar: number | undefined;
            planarName: string | undefined;
        } | undefined;
        ignore: number;
        extra: number;
        base: number;
        critScale: number;
        planar: number;
        total: number;
        measured: number | undefined;
    } | undefined;
    weakTotals: number[] | undefined;
    dance: {
        title: string;
        sets: {
            cavalry: boolean;
            planar: number | undefined;
            planarName: string | undefined;
        } | undefined;
        effect: number;
        bonus: number;
        scale: number | undefined;
        previousIgnore: number;
        planar: number;
        total: number;
        ignore: number;
        measured: number | undefined;
    } | undefined;
    burn: {
        before: number;
        previous: number;
        previousIgnore: number;
        effect: number;
        total: number;
        core: number;
        shift: number;
        scale: number;
        amp: number;
        active: boolean;
        next: number | undefined;
        sets: {
            cavalry: boolean;
            planar: number | undefined;
            planarName: string | undefined;
        } | undefined;
        planar: number;
        measured: number | undefined;
        ignore: number;
    } | undefined;
    hpOnly: boolean;
    coneEffects: {
        label: string;
        value: string;
    }[];
    defOnly: boolean;
    def: number;
    shield: {
        title: string;
        bonus: number;
        bingo: {
            each: number;
            lowest: number;
        } | undefined;
        lv: number;
        ratio: number;
        fixed: number;
        before: number | undefined;
        value: number;
        cap: number | undefined;
    } | undefined;
    hp: number;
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
    totals: {
        index: number;
        title: string;
        expected: number;
    }[];
    allies: {
        label: string;
        value: number;
        baseline: number;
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
    }[];
    level: number;
    resist: number;
    defense: number;
};
export type DamageReport = Exclude<ReturnType<typeof damage>, string>;
