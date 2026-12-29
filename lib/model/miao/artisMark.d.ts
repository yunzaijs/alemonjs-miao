/** 加权词条数用于展示和群排行。单件按自身评级，整套按已装备部位的平均值评级。 */
import type { ArtifactData, ProfileAvatar } from './enka';
export type ArtisGrade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'ACE' | 'MAX';
export interface ArtisGradeInfo {
    grade: ArtisGrade;
    color: string;
}
export declare function getGrade(weightedRolls: number): ArtisGradeInfo;
export interface CharWeights {
    暴击率: number;
    暴击伤害: number;
    攻击力: number;
    生命值: number;
    防御力: number;
    元素精通: number;
    元素充能效率: number;
}
export interface ArtifactScore {
    mark: number;
    grade: ArtisGradeInfo;
    subScores: {
        name: string;
        score: number;
    }[];
}
/**
 * 计算单个圣遗物评分
 * @param art 圣遗物数据
 * @param charName 角色名（用于获取权重）
 */
export declare function scoreArtifact(art: ArtifactData, charName: string): ArtifactScore;
export interface CharacterArtisScore {
    totalMark: number;
    avgMark: number;
    grade: ArtisGradeInfo;
    artifacts: (ArtifactScore & {
        pos: number;
        name: string;
    })[];
}
/**
 * 计算角色全部圣遗物的综合评分
 */
export declare function scoreCharacterArtifacts(avatar: ProfileAvatar): CharacterArtisScore;
