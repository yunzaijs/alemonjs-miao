import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export declare const voidIds: Set<number>;
type Skill = SkillTable['skills'][number];
export declare function voidState(a: ProfileAvatar, rank: number, pro: boolean, mode: string): "星魂加攻需要基础攻击力，请刷新面板。" | {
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
    dotBonus: number;
    dotTaken: number;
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
    slow: (s: Skill) => boolean;
};
export {};
