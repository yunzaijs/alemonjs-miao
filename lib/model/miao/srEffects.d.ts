import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export declare function shieldSet(actor: ProfileAvatar): {
    name: string;
    pieces: number;
    bonus: number;
    cd: number;
} | undefined;
export declare function leverage(def: number): number;
export declare function fireSets(actor: ProfileAvatar): {
    cavalry: boolean;
    planar: number | undefined;
    planarName: string | undefined;
} | undefined;
export type BreakSets = ReturnType<typeof fireSets>;
export declare function breakStats(actor: ProfileAvatar, before: number, sets?: BreakSets, battleSpeed?: number): {
    planar: number;
    total: number;
    ignore: number;
    measured: number | undefined;
};
export declare function superBreak(actor: ProfileAvatar, table: SkillTable, soul: number, sets?: BreakSets): {
    summary: {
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
    };
    ignore: number;
    total: number;
    scale: number | undefined;
    hit: (units: number, follow: boolean, defense: number, resist: number, amp: number) => number;
} | undefined;
export declare function combustion(actor: ProfileAvatar, table: SkillTable, enhanced: boolean, attack: number, sets?: ReturnType<typeof fireSets>, extraAmp?: number): {
    summary: {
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
    };
    ignore: number;
    total: number;
    scale: number;
    amp: number;
    direct: (cost: number) => number;
    superHit: (cost: number, defense: number, resist: number, six?: boolean) => number;
} | undefined;
export declare function sparkleBuff(actor: ProfileAvatar, table: SkillTable, enhanced: boolean, extraCd?: number, rank?: number): {
    stacks: number;
    turns: number;
    points: number | undefined;
    label: string;
    crit: number | undefined;
    normal: number | undefined;
    ult: number | undefined;
} | undefined;
