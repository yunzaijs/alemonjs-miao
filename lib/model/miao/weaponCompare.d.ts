import type { ProfileAvatar } from './enka.js';
export declare function compareWeapons(avatars: ProfileAvatar[], target: string, index?: number, requested?: number, enemy?: number): string | {
    level: number;
    name: string;
    rarity: number;
    type: string;
    index: number;
    skills: number;
    title: string;
    weapon: string;
    current: number;
    page: number;
    pages: number;
    total: number;
    top: number;
    items: {
        name: string;
        star: number;
        level: number;
        one: number;
        bonus: string;
        five?: number;
        refinements?: number[];
        current: boolean;
    }[];
};
