import { type ProfilePolicy } from './profileCache';
export interface ArtifactSubstat {
    key: string;
    name: string;
    value: string;
}
export interface ArtifactData {
    pos: number;
    setId?: number;
    name: string;
    setName: string;
    icon: string;
    rarity: number;
    level: number;
    mainKey: string;
    mainName: string;
    mainValue: string;
    subStats: ArtifactSubstat[];
}
export interface TalentData {
    a: number;
    e: number;
    q: number;
}
export interface StatEntry {
    name: string;
    key: string;
    value: string;
    base?: string;
    plus?: string;
}
export interface ProfileAvatar {
    id: number;
    name: string;
    abbr: string;
    element: string;
    rarity: number;
    level: number;
    cons: number;
    fetter: number;
    icon: string;
    sideIcon: string;
    weapon?: {
        id?: number;
        stats?: ArtifactSubstat[];
        name: string;
        icon: string;
        level: number;
        rarity: number;
        affix: number;
        promotion?: number;
    };
    talent?: TalentData;
    stats?: StatEntry[];
    combat?: Record<string, number>;
    passiveLevel?: number;
    elationLevel?: number;
    alternateElationLevel?: number;
    enhanced?: boolean;
    thornsTrace?: boolean;
    healingTrace?: boolean;
    aventurine?: {
        leverage: boolean;
        bingo: boolean;
        hot: boolean;
    };
    ghostLoad?: boolean;
    loomTrace?: boolean;
    bearingTrace?: boolean;
    aidTraces?: {
        spark: boolean;
        ignite: boolean;
        army: boolean;
        command: boolean;
        ward: boolean;
        arrival: boolean;
    };
    studyTraces?: string[];
    memoSkill?: number;
    memoTalent?: number;
    stormTrace?: boolean;
    musicianSkill?: number;
    musicianTalent?: number;
    destructionTraces?: string[];
    nihilityTraces?: string[];
    iceTraces?: string[];
    guardTrace?: boolean;
    fightingSpirit?: boolean;
    plumTrace?: boolean;
    harmonyTraces?: {
        solo: boolean;
        toughness: boolean;
    };
    fireModules?: {
        core: boolean;
        armor: boolean;
        shift: boolean;
    };
    inductionTrace?: boolean;
    feixiaoTrace?: boolean;
    topazTrace?: boolean;
    tortureTrace?: boolean;
    quantumTrace?: boolean;
    promoted?: boolean;
    ascension?: number;
    artifacts?: ArtifactData[];
}
export interface ProfileData {
    uid: string;
    nickname: string;
    level: number;
    signature: string;
    avatars: ProfileAvatar[];
    updateTime: string;
    servName?: string;
    ttl?: number;
    cached?: boolean;
    stale?: boolean;
}
/** Enka 属性 ID → 可读文本 */
export declare const ARTIFACT_PROP_NAME: Record<string, string>;
/** 从 fightPropMap 提取属性面板 */
export declare function extractStats(fightProps: Record<string, number>): StatEntry[];
export declare function fetchEnkaGS(uid: string, policy?: ProfilePolicy): Promise<ProfileData | null>;
export declare function fetchMihomoSR(uid: string, policy?: ProfilePolicy): Promise<ProfileData | null>;
export declare function fetchProfile(uid: string, game: string, policy?: ProfilePolicy): Promise<ProfileData | null>;
