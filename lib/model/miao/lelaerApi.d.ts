type Mode = 'abyss' | 'hard';
type Metric = 'usage' | 'appearance' | 'ownership' | 'constellation';
interface Row {
    name: string;
    star?: number;
    avatar?: string;
    use_rate?: unknown;
    own_rate?: unknown;
    collection?: unknown;
    use?: unknown;
    rank_class?: string;
}
interface ResponseData {
    has_list?: Row[];
    data?: Row[];
    title?: string;
    version?: string;
    last_update?: string;
    update?: string;
    tips?: string;
    code?: number;
}
export declare function normalizeRank(raw: ResponseData | null, metric?: Metric): {
    data: {
        name: string;
        star: number;
        avatar: string;
        use_rate: number | undefined;
        own_rate: number | undefined;
        collection: number | undefined;
        rate: number;
        rank_class: string;
    }[];
    update: string;
    difficulty: string | undefined;
    version: string;
    title: string;
    sample: number | undefined;
} | null;
export declare function getAbyssRank(mode: Mode, metric: Metric): Promise<{
    data: {
        name: string;
        star: number;
        avatar: string;
        use_rate: number | undefined;
        own_rate: number | undefined;
        collection: number | undefined;
        rate: number;
        rank_class: string;
    }[];
    update: string;
    difficulty: string | undefined;
    version: string;
    title: string;
    sample: number | undefined;
} | null>;
export {};
