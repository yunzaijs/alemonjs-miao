import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export interface StudyTable {
    attack?: number[];
    main?: number[];
    side?: number[];
    crit?: number[];
    amp?: number[];
    cd?: number[];
    vuln?: number[];
    link?: number[];
    pen?: number[];
    extra?: number[];
    judge?: number[];
    ult?: number[];
    siege?: number[];
    skill?: number[];
    energy?: number[];
    heal?: number[];
    ignore?: number[];
    step?: number[];
    me?: number;
    mt?: number;
}
export declare function studyState(a: ProfileAvatar, table: StudyTable, soul: number): "缺少基础攻击力，请刷新角色面板。" | {
    title: string;
    extra: string;
    lines: {
        label: string;
        value: string;
    }[];
    notes: string[];
    skill: (s: SkillTable["skills"][number]) => {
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
