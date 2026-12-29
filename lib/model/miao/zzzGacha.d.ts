import { type GachaItem } from './gachaLog';
export declare const order: number[];
export declare function frequency(text: string): 0 | 2001 | 1001 | 3001 | 5001 | 12001 | 13001;
export declare function frequencyReport(pools: Record<number, GachaItem[]>, text: string, uid: string, notice: string): {
    distribution: import("./gachaLog").GachaAnalysis | undefined;
    uid: string;
    notice: string;
    period: string;
    channels: {
        id: number;
        title: string;
        count: number;
        top: number;
        since: number;
        avg: string;
        sinceLabel: string;
    }[];
    page: number;
    pages: number;
    showAll: boolean;
    pool: number;
    items: {
        channel: string;
        icon: string;
        partial: boolean | undefined;
        gap: number;
        grade: string;
        id: string;
        name: string;
        itemType: string;
        rankType: number;
        gachaType: number;
        time: string;
    }[];
    count: number;
    s: number;
    a: number;
};
export type FrequencyReport = ReturnType<typeof frequencyReport>;
