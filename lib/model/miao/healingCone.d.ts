import type { ProfileAvatar } from './enka';
export declare function hasHealingCone(a: ProfileAvatar): boolean;
export declare function attacksWithUltimate(a: ProfileAvatar): boolean;
export declare function healingCone(a: ProfileAvatar, targetHp?: number, recorded?: number): "当前光锥没有可单独模拟的治疗效果。" | "光锥叠影等级无效，请更新面板。" | "仅惊魂夜、暖夜不会漫长可指定目标生命上限，范围为 1 至 999999。" | "仅时节不居可输入记录治疗量，范围为 1 至 999999。" | "请更新真珠的防御力。" | "缺少面板效果抵抗，无法计算此时恰好。" | "缺少生命上限，无法计算普攻自疗。" | "暂未收录该光锥的触发条件。" | {
    name: string;
    affix: number;
    target: boolean;
    label: string;
    slots: string;
    effects: {
        label: string;
        value: string;
    }[];
    vulnerable: number;
    damageBonus: number;
    record: number;
    bonus: number;
    extra: {
        title: string;
        hp: number;
        raw: number;
    }[];
};
export type HealingCone = Exclude<ReturnType<typeof healingCone>, string>;
