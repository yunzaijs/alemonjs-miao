interface Planet {
    uid: string;
    at: number;
    name: string;
    house: number | null;
    tree: number | null;
    days: number | null;
    percent: number | null;
    current: number | null;
    neighbors: unknown[] | null;
}
export type PlanetQuery = (user: string, refresh?: boolean) => Promise<{
    data: Planet;
} | {
    error: string;
}>;
export declare function snapshot(p: Planet): {
    at: number;
    name: string;
    房屋: number | null;
    露卡树: number | null;
    入住: number | null;
    居邻: number | null;
    收藏: number | null;
    图鉴: number | null;
};
export type Snapshot = ReturnType<typeof snapshot>;
export declare const metrics: readonly ["房屋", "露卡树", "入住", "居邻", "收藏", "图鉴"];
export declare function stamp(at: number): string;
export declare function compare(now: Snapshot, old: Snapshot): string[];
export declare function ranking(samples: Snapshot[], cmd: string, limit: number, now?: number): string[];
export {};
