import { parseTeams } from './abyssTeams.js';
type Mode = 'abyss' | 'hard';
type Metric = 'usage' | 'appearance' | 'ownership' | 'constellation';
interface Row {
    name: string;
    star?: number;
    avatar?: string;
    use_rate?: unknown;
    use_rate_old?: unknown;
    own_rate?: unknown;
    collection?: unknown;
    use?: unknown;
    own?: unknown;
    distribution?: number[];
    rank_class?: string;
}
interface ResponseData {
    roles?: ReturnType<typeof normalizeRoles>;
    has_list?: Row[];
    data?: Row[];
    title?: string;
    version?: string;
    last_update?: string;
    update?: string;
    tips?: string;
    code?: number;
    result?: unknown;
    teams?: ReturnType<typeof parseTeams>;
}
export declare function rankedRows(raw: ResponseData): Row[];
export declare function normalizeRank(raw: ResponseData | null, metric?: Metric): {
    data: {
        rate: number;
        rank_class: string;
        owned: number | undefined;
        appearances: number | undefined;
        appearance: number | undefined;
        use_rate: number | undefined;
        previous: number | undefined;
        own_rate: number | undefined;
        collection: number | undefined;
        name: string;
        star: number;
        avatar: string;
    }[];
    sample: number | undefined;
    difficulty: string | undefined;
    version: string;
    title: string;
    update: string;
} | null;
export declare function roleSample(raw: ResponseData | null, name: string): {
    distribution: number[] | undefined;
    owned: number | undefined;
    appearances: number | undefined;
    appearance: number | undefined;
    use_rate: number | undefined;
    previous: number | undefined;
    own_rate: number | undefined;
    collection: number | undefined;
    sample: number | undefined;
    difficulty: string | undefined;
    version: string;
    title: string;
    update: string;
} | undefined;
export declare function getRoleSamples(name: string): Promise<{
    label: string;
    sample: {
        distribution: number[] | undefined;
        owned: number | undefined;
        appearances: number | undefined;
        appearance: number | undefined;
        use_rate: number | undefined;
        previous: number | undefined;
        own_rate: number | undefined;
        collection: number | undefined;
        sample: number | undefined;
        difficulty: string | undefined;
        version: string;
        title: string;
        update: string;
    } | undefined;
}[]>;
export declare function usageChanges(rows: NonNullable<ReturnType<typeof normalizeRank>>['data']): {
    previous: number;
    delta: number;
    rate: number;
    rank_class: string;
    owned: number | undefined;
    appearances: number | undefined;
    appearance: number | undefined;
    use_rate: number | undefined;
    own_rate: number | undefined;
    collection: number | undefined;
    name: string;
    star: number;
    avatar: string;
}[];
export declare function normalizeRoles(input: unknown): {
    name: any;
    avatar: any;
    star: number;
    count: number;
    avg: number;
    rates: number[];
    weapons: {
        name: string;
        rate: number;
    }[];
    sets: {
        name: string;
        rate: number;
    }[];
}[];
export declare function constellationIndex(text: string): number;
export declare function getAbyssRank(mode: Mode, metric: Metric): Promise<{
    data: {
        rate: number;
        rank_class: string;
        owned: number | undefined;
        appearances: number | undefined;
        appearance: number | undefined;
        use_rate: number | undefined;
        previous: number | undefined;
        own_rate: number | undefined;
        collection: number | undefined;
        name: string;
        star: number;
        avatar: string;
    }[];
    sample: number | undefined;
    difficulty: string | undefined;
    version: string;
    title: string;
    update: string;
} | null>;
export declare function getAbyssTeams(hard?: boolean): Promise<{
    teams: {
        members: {
            name: string;
            avatar?: string;
            star?: number;
        }[];
        up: number;
        mid?: number;
        down: number;
    }[];
    difficulty: string | undefined;
    version: string;
}>;
export declare function getConstellations(index: number): Promise<{
    rows: {
        rate: number;
        name: any;
        avatar: any;
        star: number;
        count: number;
        avg: number;
        rates: number[];
        weapons: {
            name: string;
            rate: number;
        }[];
        sets: {
            name: string;
            rate: number;
        }[];
    }[];
    update: string;
    version: string;
}>;
export declare function equipmentUsage(name: string): Promise<{
    update: string;
    version: string;
    name: any;
    avatar: any;
    star: number;
    count: number;
    avg: number;
    rates: number[];
    weapons: {
        name: string;
        rate: number;
    }[];
    sets: {
        name: string;
        rate: number;
    }[];
} | undefined>;
export {};
