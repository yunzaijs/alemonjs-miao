type Pool = {
    version: string;
    phase: string;
    name: string;
    kind: string;
    title: string;
    lower: string;
    start: string;
    end: string;
};
export declare function parsePools(text: string): {
    rows: Pool[];
    checked: string;
};
export declare function loadPools(): Promise<{
    rows: Pool[];
    checked: string;
} | null>;
type Entry = Pool & {
    count: number;
    grade: 'S' | 'A';
    wait: number | null;
};
export declare function poolPage(data: ReturnType<typeof parsePools>, query: string, stats: boolean, requested?: number, now?: number): {
    stats: boolean;
    ranking: boolean;
    grade: string;
    kind: string;
    today: string;
    query: string;
    page: number;
    pages: number;
    checked: string;
    version: string | undefined;
    total: number;
    agents: number;
    ended: number;
    active: number;
    rows: Entry[];
};
export declare const waitText: (r: Entry) => string;
export {};
