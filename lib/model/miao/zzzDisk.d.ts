import type { Panel } from './zzzPanel';
export declare function diskReport(panel: Panel): {
    key: string;
    rows: {
        slot: number;
        disk: {
            setId?: number;
            rarity?: string;
            name: string;
            slot: string;
            level: string;
            main: {
                rolls?: number;
                id?: string;
                base?: string;
                name: string;
                value: string;
            }[];
            subs: {
                rolls?: number;
                id?: string;
                base?: string;
                name: string;
                value: string;
            }[];
        } | undefined;
        score: {
            detail: {
                name: string;
                value: string;
                n: number;
                w: number;
            }[];
            count: number;
            score: number;
            grade: string;
        } | null;
    }[];
    valid: number;
    sum: number;
    grade: string;
};
