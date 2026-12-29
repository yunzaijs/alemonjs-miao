import type { AvatarInfo } from './../../img/views/AvatarCard.js';
export type Schedule = {
    label: string;
    domains: {
        study: string;
        forge: string;
        books: {
            name: string;
        }[];
        ores: {
            name: string;
        }[];
    }[];
};
type Member = Pick<AvatarInfo, 'name' | 'icon' | 'rarity' | 'level' | 'weapon'>;
export declare function personalMaterials(schedule: Schedule, roster: Member[], requested?: number): {
    page: number;
    pages: number;
    label: string;
    groups: {
        members: Member[];
        domain: string;
        name: string;
        weapon: boolean;
        icon: string;
    }[];
    characters: number;
    equipped: number;
    domains: number;
};
export {};
