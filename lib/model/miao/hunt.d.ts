import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export declare function marchFollow(id: number, rank: number): boolean;
export declare const huntIds: Set<number>;
export declare function huntState(a: ProfileAvatar, table: SkillTable, rank: number, enhanced: boolean): "缺少基础攻击力，无法计算不死途四魂。" | {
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
export declare function appendHuntSkills(skills: SkillTable['skills'], a: ProfileAvatar, rank: number): void;
