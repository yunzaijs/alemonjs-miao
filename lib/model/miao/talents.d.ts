import type { Schedule } from './personalMaterials';
import type { AvatarInfo } from './../../img/views/AvatarCard.js';
type Detail = {
    base?: {
        id?: number;
    };
    skills?: {
        level?: number;
        skill_type?: number;
    }[];
};
export declare function talentReport(roster: AvatarInfo[], details: Detail[], schedule: Schedule | undefined, requested: number): {
    page: number;
    pages: number;
    total: number;
    missing: number;
    distribution: number[];
    items: {
        name: string;
        weapon: string;
        rank: number;
        icon: string;
        rarity: number;
        level: number;
        book: any;
        levels: (number | undefined)[];
        sum: number;
    }[];
};
export {};
