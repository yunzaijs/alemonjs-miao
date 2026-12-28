import type { ProfileAvatar } from './enka';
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
        name: string;
        icon: string;
        level: number;
        rarity: number;
        affix: number;
    };
    talent?: import("./enka").TalentData;
    stats?: import("./enka").StatEntry[];
    combat?: Record<string, number>;
    passiveLevel?: number;
    quantumTrace?: boolean;
    promoted?: boolean;
    artifacts?: import("./enka").ArtifactData[];
    faceImg: string | undefined;
}[]>;
