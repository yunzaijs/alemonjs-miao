import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export declare const destructionIds: Set<number>;
type Skill = SkillTable['skills'][number];
export declare function destructionSouls(a: ProfileAvatar, rank: number, pro: boolean): "克拉拉二魂需要基础攻击力，请刷新面板。" | {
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
};
export declare function appendDestructionSkills(skills: Skill[], table: SkillTable, a: ProfileAvatar): void;
export {};
