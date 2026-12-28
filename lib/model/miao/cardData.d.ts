import type { AvatarInfo } from '../../img/views/AvatarCard.js';
import type { AbyssData } from '../../img/views/AbyssCard.js';
type Row = Record<string, unknown>;
export declare function cardAvatars(game: string, data?: Row): AvatarInfo[];
interface SrFloor {
    name: string;
    star_num: number;
    round_num: number;
    node_1?: {
        avatars: Row[];
    };
    node_2?: {
        avatars: Row[];
    };
}
export declare function challengeFloors(details: SrFloor[]): AbyssData['floors'];
export {};
