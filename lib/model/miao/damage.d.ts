import type { ProfileAvatar, TalentData } from './enka';
export interface SkillTable {
    ids: number[];
    stateRates?: number[];
    skills: {
        slot: keyof TalentData;
        title: string;
        bonus: string;
        rates: number[];
    }[];
}
export declare function stances(id: number): string[];
export declare function damage(game: 'gs' | 'sr', avatar: ProfileAvatar, stance?: string): "缺少战斗属性，请更新公开面板。" | "面板攻击力或双暴数据不完整。" | "该角色不支持这一战斗状态。" | "需要生命上限、基础攻击力和元素战技等级。" | "未读取到希儿的再现天赋等级。" | "缺少基础速度，无法计算战技加速。" | "缺少速度，无法计算光锥层数。" | "面板缺少有效元素精通，请更新公开面板。" | "暂时没有可核对的技能倍率或等级，请查看角色面板。" | {
    game: "gs" | "sr";
    notes: string[];
    stance: string;
    reaction: string | undefined;
    multiplier: number;
    butterfly: boolean;
    atk: number;
    crit: number;
    cd: number;
    rows: {
        slot: keyof TalentData;
        title: string;
        lv: number;
        ratio: number;
        bonus: number;
        baseline: number;
        normal: number;
        critical: number;
        expected: number;
    }[];
    level: number;
    resist: number;
    defense: number;
};
export type DamageReport = Exclude<ReturnType<typeof damage>, string>;
