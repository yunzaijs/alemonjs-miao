import type { ProfileAvatar } from './enka';
export declare function traceFollow(actor: ProfileAvatar, slot: string): boolean;
export declare function hasConeScenario(actor: ProfileAvatar, soulMode?: boolean): boolean;
export declare function coneScenario(actor: ProfileAvatar, speed: number, defense?: number, soulMode?: boolean): "当前光锥没有可单独模拟的治疗效果。" | "光锥叠影等级无效，请更新面板。" | "仅惊魂夜、暖夜不会漫长可指定目标生命上限，范围为 1 至 999999。" | "仅时节不居可输入记录治疗量，范围为 1 至 999999。" | "请更新真珠的防御力。" | "缺少面板效果抵抗，无法计算此时恰好。" | "缺少生命上限，无法计算普攻自疗。" | "暂未收录该光锥的触发条件。" | "该光锥仅提升追加攻击，请确认角色支持追击且面板含天赋等级或对应技能等级。" | "当前光锥暂无适配该角色的伤害模拟，请查看静态伤害。" | "请先更新光锥叠影等级。" | "缺少速度，无法确认光锥增益。" | "缺少基础攻击力，无法计算光锥增益。" | "缺少角色能量上限，无法计算光锥增益。" | "缺少基础防御力，请刷新面板。" | "缺少防御力，请刷新面板。" | "缺少生命上限，请刷新面板。" | "缺少能量上限，请刷新面板。" | "缺少攻击力，请刷新面板。" | {
    joyCone: {
        name: string;
        first: number;
        second: number;
    } | undefined;
    utility: {
        name: string;
        first: number;
        second: number;
        speed: number;
    } | undefined;
    harmony: {
        effects: {
            label: string;
            value: string;
        }[];
        speed: number;
        targetCd: number;
    } | undefined;
    cost: number;
    bloodCost: number;
    bloodBonus: number;
    healHp: number;
    healAtk: number;
    healLost: number;
    teamRes: number;
    mitigation: number;
    defense: number;
    ultDef: number;
    burnDef: number;
    shieldHp: number;
    reduction: number;
    breakAmp: number;
    ultIgnore: number;
    notes: string[];
    shred: number;
    dotAmp: number;
    skillAttack: number;
    attack: number;
    crit: number;
    cd: number;
    vulnerable: number;
    a: number;
    e: number;
    q: number;
    dot: number;
    dotIgnore: number;
    followIgnore: number;
    follow: number;
    t: number;
    allIgnore: number;
    ignore: number;
    ultCrit: number;
};
