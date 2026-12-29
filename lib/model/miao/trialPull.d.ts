type Game = 'gs' | 'sr';
type Kind = 'gear' | 'role';
type Result = {
    name: string;
    star: number;
    index: number;
    target: boolean;
};
export type Trial = {
    pity: number;
    four: number;
    total: number;
    guaranteed: boolean;
    fate: boolean;
    selected: string;
    banner: string;
    history: Result[];
};
export declare function banner(game: Game, kind: Kind, now?: number): {
    game: Game;
    kind: Kind;
    key: string;
    title: string;
    five: string[];
    four: string[];
};
export declare function simulate(b: ReturnType<typeof banner>, last: Trial | undefined, action: string, name?: string, rand?: () => number): string | {
    state: Trial;
    draws: Result[];
    target: string;
    b: {
        game: Game;
        kind: Kind;
        key: string;
        title: string;
        five: string[];
        four: string[];
    };
};
export declare function trialPull(identity: string[], game: Game, kind: Kind, action: string, name?: string): Promise<string | {
    state: Trial;
    draws: Result[];
    target: string;
    b: {
        game: Game;
        kind: Kind;
        key: string;
        title: string;
        five: string[];
        four: string[];
    };
}>;
export {};
