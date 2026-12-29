import type { ProfileAvatar } from './enka';
type Game = 'gs' | 'sr';
type Step = {
    name: string;
    title: string;
    times: number;
    at?: number;
    amount: number;
    total: number;
    condition: string;
};
export type Rotation = {
    command: string;
    created: number;
    enemy: number;
    duration?: number;
    av?: number;
    total: number;
    dps?: number;
    steps: Step[];
    members: {
        name: string;
        amount: number;
    }[];
};
export declare const example: (game: Game) => "20秒 0@夜兰:2 3@胡桃:2x5/蒸发+夜兰" | "15秒 0@桑博:1 4@卡芙卡:2 4@卡芙卡:6+桑博";
export declare function simulate(game: Game, avatars: ProfileAvatar[], command: string, enemy: number): Rotation | string;
export declare function saveRotation(key: string, r: Rotation): Promise<void>;
export declare function history(key: string, order: string): Promise<Rotation[]>;
export {};
