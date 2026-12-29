export declare const pools: {
    gs: {
        role: {
            rate: number;
            name: string;
            base: number;
            soft: number;
            step: number;
            hard: number;
        };
        gear: {
            base: number;
            soft: number;
            step: number;
            hard: number;
            rate: number;
            name: string;
        };
    };
    sr: {
        role: {
            rate: number;
            name: string;
            base: number;
            soft: number;
            step: number;
            hard: number;
        };
        gear: {
            base: number;
            soft: number;
            step: number;
            hard: number;
            rate: number;
            name: string;
        };
    };
};
type Pool = typeof pools.gs.role;
export declare function chanceAt(pool: Pool, n: number): number;
export declare function expectation(text: string): string | {
    readonly game: "gs" | "sr";
    readonly copies: number;
    readonly cmd: string;
    readonly budget: number;
    readonly pity: number;
    readonly guaranteed: boolean;
    readonly pool: {
        rate: number;
        name: string;
        base: number;
        soft: number;
        step: number;
        hard: number;
    } | {
        base: number;
        soft: number;
        step: number;
        hard: number;
        rate: number;
        name: string;
    } | {
        rate: number;
        name: string;
        base: number;
        soft: number;
        step: number;
        hard: number;
    } | {
        base: number;
        soft: number;
        step: number;
        hard: number;
        rate: number;
        name: string;
    };
    readonly rows: {
        title: string;
        mean: number;
        median: number;
        safe: number;
        chance: number;
        limit: number;
    }[];
    readonly index: number;
    readonly gear: boolean;
};
export type Estimate = Exclude<ReturnType<typeof expectation>, string>;
export declare function percent(p: number): string;
export {};
