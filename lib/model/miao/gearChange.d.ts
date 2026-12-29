import type { Alias } from './roleAlias.js';
import { damage } from './damage.js';
import type { ProfileAvatar } from './enka.js';
type Game = 'gs' | 'sr';
export declare function simulateGear(game: Game, avatars: ProfileAvatar[], target: string, changes: string, enemy?: number, custom?: Alias[]): string | {
    game: Game;
    level: number;
    name: string;
    rarity: number;
    swaps: {
        slot: string;
        source: string;
        before: string;
        after: string;
    }[];
    passive: string;
    metrics: {
        name: string;
        before: string;
        after: string;
        delta: string;
    }[];
    hits: {
        name: string;
        before: number;
        after: number;
    }[];
    score: number[];
};
export declare function coneRanks(actor: ProfileAvatar, current: import('./damage.js').DamageReport, evaluate: (a: ProfileAvatar) => ReturnType<typeof damage>): {
    title: string;
    index: number;
    hits: number[];
}[];
export declare function calculateGear(game: Game, actor: ProfileAvatar, selected: Map<number, ProfileAvatar>, candidate?: ProfileAvatar['weapon'], enemy?: number): string | {
    game: Game;
    level: number;
    name: string;
    rarity: number;
    swaps: {
        slot: string;
        source: string;
        before: string;
        after: string;
    }[];
    passive: string;
    metrics: {
        name: string;
        before: string;
        after: string;
        delta: string;
    }[];
    hits: {
        name: string;
        before: number;
        after: number;
    }[];
    score: number[];
};
export {};
