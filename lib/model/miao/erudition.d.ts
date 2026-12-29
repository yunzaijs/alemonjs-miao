import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
type Skill = SkillTable['skills'][number];
export declare const eruditionIds: Set<number>;
export declare function eruditionState(a: ProfileAvatar, table: SkillTable, rank: number): "黑塔六魂需要基础攻击力，请刷新面板。" | {
    title: string;
    extra: string;
    lines: {
        label: string;
        value: string;
    }[];
    notes: string[];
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
    attack: number;
    bonus: number;
    crit: number;
    cd: number;
    pen: number;
    ignore: number;
    vulnerability: number;
    tileAtk: number;
};
export declare function appendEruditionSkills(skills: Skill[], table: SkillTable, a: ProfileAvatar, rank: number): void;
export {};
