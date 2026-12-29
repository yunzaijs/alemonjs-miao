import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export interface DestructionTable {
    core?: number[];
    amp?: number[];
    recover?: number[];
    enter?: number[];
    stacks?: number[];
    roar?: number[];
    ignore?: number[];
    ult?: number[];
    link?: number[];
    energy?: number;
    cd?: number[];
    attack?: number[];
}
type Skill = SkillTable['skills'][number];
export declare function destructionState(a: ProfileAvatar, table: DestructionTable, soul: number): "缺少基础攻击力，请刷新角色面板。" | {
    vulnerability: number;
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
        hits: {
            amp: number;
            weighted: (bonus: number) => number;
        } | undefined;
        ignore: number;
        life: number;
        ratio: number;
        scale: number;
        enemy: number;
        truth: number;
        atk: number;
    };
    attack: number;
    bonus: number;
    crit: number;
    cd: number;
    pen: number;
    ignore: number;
};
export {};
