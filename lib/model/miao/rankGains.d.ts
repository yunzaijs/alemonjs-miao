import type { DamageReport } from './damage.js';
import type { ProfileAvatar } from './enka.js';
export declare function rankGains(actor: ProfileAvatar, current: DamageReport, evaluate: (actor: ProfileAvatar, mode: string) => DamageReport | string): {
    title: string;
    index: number;
    levels: number[];
    hits: (number | null)[];
}[];
