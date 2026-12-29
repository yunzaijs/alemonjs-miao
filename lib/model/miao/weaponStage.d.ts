import type { Alias } from './roleAlias.js';
import weapons from './../../assets/gs/weapons.json';
import type { ProfileAvatar } from './enka.js';
export declare function stageWeapon(item: (typeof weapons)[number], affix: number, stage?: string): {
    name: string;
    level: number;
    ascended: boolean;
    rarity: number;
    affix: number;
    stats: {
        key: string;
        name: string;
        value: string;
    }[];
    icon: string;
} | undefined;
export declare function parseWeapon(token: string, actor: ProfileAvatar, custom?: Alias[]): string | {
    name: string;
    level: number;
    ascended: boolean;
    rarity: number;
    affix: number;
    stats: {
        key: string;
        name: string;
        value: string;
    }[];
    icon: string;
} | {
    affix: number;
    id?: number;
    stats?: import("./enka.js").ArtifactSubstat[];
    name: string;
    icon: string;
    level: number;
    rarity: number;
    promotion?: number;
} | undefined;
