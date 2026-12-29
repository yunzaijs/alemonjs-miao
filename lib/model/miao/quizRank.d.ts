export declare const periods: string[];
export declare function quizPeriods(now?: number): {
    period: string;
    date: string;
    range: string;
    expires: number;
}[];
export declare function finishQuiz(key: string, raw: string, user: string, points: number): Promise<number>;
export declare function quizRank(key: string, user: string, period: string): Promise<{
    count: number;
    score: number;
    rank: number;
    rows: {
        place: number;
        mine: boolean;
        label: string;
        points: number;
    }[];
    period: string;
    date: string;
    range: string;
    expires: number;
}>;
export type QuizRankData = Awaited<ReturnType<typeof quizRank>>;
