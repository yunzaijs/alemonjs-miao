import type { ProfileAvatar } from './enka';
export declare function detonationOptions(members: ProfileAvatar[]): ("桑博" | "桂乃芬" | "希露瓦" | "虎克" | "卢卡" | "椒丘" | "黑天鹅")[];
type Amplification = {
    all: number;
    dot: number;
    ultimate: number;
    label: string;
};
export declare function hasTeamAmp(team: string): boolean;
export declare function statusAmp(actor: ProfileAvatar, state: string): Amplification | string;
export declare function teamDots(team: string, members: ProfileAvatar[], enemy: number, apply?: boolean, shred?: number, dotBonus?: number): string | {
    label: string;
    value: number;
    baseline: number;
    level: number;
    atk: number;
    amp?: Amplification;
}[];
export {};
