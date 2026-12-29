import { type PoolRecord } from './poolData';
import type { Alias } from './roleAlias';
type Span = {
    first: string;
    last: string;
    from: number;
    to: number;
    gap?: number;
};
export declare const localDate: (ms: number) => string;
export declare function collectRuns(rows: PoolRecord[], now: number): {
    items: {
        latest: Span;
        wait: number | null;
        count: number;
        name: string;
        star: number;
        equipment: boolean;
        spans: Span[];
    }[];
    through: string;
};
export declare function rerunQuery(text: string, custom?: Alias[], now?: number): {
    error: string;
    actions: [string, string][][];
    game?: undefined;
    through?: undefined;
    asOf?: undefined;
    scope?: undefined;
    stats?: undefined;
    star?: undefined;
    equipment?: undefined;
    kind?: undefined;
    title?: undefined;
    readonly label?: undefined;
    total?: undefined;
    offset?: undefined;
    single?: undefined;
    entries?: undefined;
    spans?: undefined;
} | {
    game: "gs" | "sr";
    through: string;
    asOf: string;
    scope: string;
    stats: boolean;
    star: number;
    equipment: boolean;
    kind: string;
    title: string;
    actions: [string, string][][];
    label: string;
    total: number;
    offset: number;
    single: {
        latest: Span;
        wait: number | null;
        count: number;
        name: string;
        star: number;
        equipment: boolean;
        spans: Span[];
    } | undefined;
    entries: {
        latest: Span;
        wait: number | null;
        count: number;
        name: string;
        star: number;
        equipment: boolean;
        spans: Span[];
    }[];
    spans: Span[];
    error?: undefined;
};
export type RerunData = Exclude<ReturnType<typeof rerunQuery>, {
    error: string;
}>;
export declare function spanLabel(span: Span): string;
export declare const waitLabel: (days: number | null) => string;
export declare const gapLabel: (s: Span) => string;
export declare function rerunText(d: RerunData): string;
export {};
