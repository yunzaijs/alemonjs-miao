import type { ProfileAvatar } from './enka';
export declare const slots: {
    gs: string[];
    sr: string[];
};
export declare function labels(): Promise<Record<string, string> | null>;
export declare function profileArt(rows: ProfileAvatar[], game: 'gs' | 'sr', gear?: boolean): Promise<{
    icon: string;
    id: number;
    name: string;
    abbr: string;
    element: string;
    rarity: number;
    level: number;
    cons: number;
    fetter: number;
    sideIcon: string;
    weapon?: {
        stats?: import("./enka").ArtifactSubstat[];
        name: string;
        icon: string;
        level: number;
        rarity: number;
        affix: number;
        promotion?: number;
    };
    talent?: import("./enka").TalentData;
    stats?: import("./enka").StatEntry[];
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
    artifacts?: import("./enka").ArtifactData[];
    faceImg: string | undefined;
}[]>;
