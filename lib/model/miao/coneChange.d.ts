import type { Alias } from './roleAlias.js';
import type { ProfileAvatar } from './enka.js';
type Weapon = NonNullable<ProfileAvatar['weapon']>;
export declare function parseCone(token: string, actor: ProfileAvatar, custom?: Alias[]): string | {
    name: string;
    icon: string;
    level: number;
    rarity: number;
    affix: number;
    promotion: number | undefined;
} | undefined;
export declare function coneDelta(actor: ProfileAvatar, right?: Weapon): string | {
    combat: {
        [x: string]: number;
    };
    lines: {
        key: string;
        name: string;
        value: string;
    }[];
    before: string;
    after: string;
};
export {};
