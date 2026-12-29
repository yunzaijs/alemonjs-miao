import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
type Skill = SkillTable['skills'][number];
export declare const harmonyIds: Set<number>;
export declare function harmonyState(a: ProfileAvatar, table: SkillTable, rank: number, enhanced: boolean): {
    title: string;
    extra: string;
    lines: {
        label: string;
        value: string;
    }[];
    notes: string[];
    attack: number;
    bonus: number;
    crit: number;
    cd: number;
    pen: number;
    ignore: number;
    vulnerability: number;
    skill: (s: Skill) => {
        add: number;
        amp: number;
        critical: number;
        pierce: number;
        ignore: number;
        atk: number;
        ratio: number;
        life: number;
        hits: undefined;
        truth: number;
        scale: number;
        enemy: number;
    };
    apply: (skills: Skill[]) => void;
};
export {};
