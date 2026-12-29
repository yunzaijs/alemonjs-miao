/**
 * 原神角色 ID → 元数据映射
 * 数据来源: Enka Network / Ambr.top
 */
export interface CharacterMeta {
    name: string;
    abbr: string;
    element: string;
    rarity: number;
    weaponType: string;
}
/** 原神角色 ID → 元数据 (基于 Enka Network 权威数据) */
export declare const GS_CHARACTERS: Record<number, CharacterMeta>;
/** Enka fightPropMap 属性 ID → 可读名/key */
export declare const FIGHT_PROP_MAP: Record<string, {
    name: string;
    key: string;
    isPercent?: boolean;
}>;
/** 根据角色 ID 获取角色元数据 */
export declare function getCharacterMeta(id: number): CharacterMeta;
/** 根据名称模糊匹配角色 (用于 #角色名详情 命令) */
export declare function matchCharacterByName(name: string, candidates: {
    id: number;
    name: string;
}[]): {
    id: number;
    name: string;
} | null;
