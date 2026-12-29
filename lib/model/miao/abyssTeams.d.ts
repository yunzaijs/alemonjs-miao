type Role = {
    name: string;
    avatar?: string;
    star?: number;
};
type Team = {
    members: Role[];
    up: number;
    mid?: number;
    down: number;
};
type PlayerRole = {
    name: string;
    level?: number;
    weapon?: {
        level?: number;
    };
    talents?: number[];
};
export declare function parseTeams(result: unknown, roles?: Role[]): Team[];
export type Lane = 'up' | 'mid' | 'down';
export declare function laneTeams(teams: Team[], lane: Lane, roster?: PlayerRole[]): {
    count: number;
    score: number;
    total: number;
    members: {
        owned: boolean;
        level: number | undefined;
        weaponLevel: number | undefined;
        talents: number[] | undefined;
        name: string;
        avatar?: string;
        star?: number;
    }[];
    ready: number;
    levels: number;
    trained: boolean;
    up: number;
    mid?: number;
    down: number;
}[];
export declare function matchTeams(teams: Team[], roster?: PlayerRole[], hard?: boolean): {
    top: {
        members: {
            owned: boolean;
            level: number | undefined;
            weaponLevel: number | undefined;
            talents: number[] | undefined;
            name: string;
            avatar?: string;
            star?: number;
        }[];
        ready: number;
        levels: number;
        trained: boolean;
        up: number;
        mid?: number;
        down: number;
    };
    middle?: {
        members: {
            owned: boolean;
            level: number | undefined;
            weaponLevel: number | undefined;
            talents: number[] | undefined;
            name: string;
            avatar?: string;
            star?: number;
        }[];
        ready: number;
        levels: number;
        trained: boolean;
        up: number;
        mid?: number;
        down: number;
    };
    bottom: {
        members: {
            owned: boolean;
            level: number | undefined;
            weaponLevel: number | undefined;
            talents: number[] | undefined;
            name: string;
            avatar?: string;
            star?: number;
        }[];
        ready: number;
        levels: number;
        trained: boolean;
        up: number;
        mid?: number;
        down: number;
    };
    ready: number;
    levels: number;
    popularity: number;
}[];
export {};
