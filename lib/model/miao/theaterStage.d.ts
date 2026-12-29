export declare function theaterStage(input?: string, now?: number): string | {
    month: string;
    previous: string;
    next: string;
    difficulty: number;
    rows: {
        title: string;
        act: number;
        challenge: boolean;
        level: number;
        enemies: string[];
    }[];
};
export type TheaterStage = Exclude<ReturnType<typeof theaterStage>, string>;
