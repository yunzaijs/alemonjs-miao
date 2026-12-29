import type { ProfileAvatar } from './enka';
export declare function cfgKey(guildId: string): string;
export interface RankConfig {
    status: number;
    number: number;
}
export declare function readRankConfig(guildId: string): Promise<RankConfig | undefined>;
export declare function getRankConfig(guildId: string): Promise<RankConfig>;
export declare function setRankConfig(guildId: string, cfg: Partial<RankConfig>): Promise<void>;
export interface RankValue {
    mark: number;
    crit?: number;
}
/** 计算角色的排名值 */
export declare function criticalStats(avatar: ProfileAvatar): {
    critRate: number | undefined;
    critDmg: number | undefined;
    crit: number | undefined;
};
export declare function calcRankValues(avatar: ProfileAvatar): RankValue;
export interface RankEntry {
    uid: string;
    score: number;
    rank: number;
}
export declare function editRank(guildId: string, user: string, charId: number, submission?: {
    uid: string;
    avatar: ProfileAvatar;
}): Promise<string>;
/**
 * 查询某个角色的排行榜
 * @param type 'mark' | 'crit'
 * @param limit 返回前 N 名
 */
export declare function getRankList(guildId: string, type: string, charId: number, limit: number): Promise<RankEntry[]>;
/**
 * 重置某角色或全部排名
 * @param charId 传 null 时重置全部
 */
export declare function resetRank(guildId: string, charId: number | null): Promise<number>;
export declare function refreshBoard(guild: string, id: number, page: number, load: (uid: string) => Promise<ProfileAvatar | undefined>): Promise<{
    pages: number;
    count: number;
    updated: number;
}>;
