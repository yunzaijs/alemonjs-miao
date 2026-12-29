export declare const groups: string[];
type Rate = {
    name: string;
    desc: string;
    param?: Record<string, {
        main: number;
        growth: number;
        format: string;
    }>;
};
type Part = {
    name: string;
    desc?: string;
    param?: Rate[];
    potential?: number[];
};
type Agent = {
    id: number;
    name: string;
    skill: Record<string, {
        description: Part[];
    }>;
    passive: {
        level: Record<string, {
            level: number;
            name: string[];
            desc: string[];
            potential?: number[];
        }>;
    };
    talent: Record<string, {
        level: number;
        name: string;
        desc: string;
    }>;
};
type Item = {
    title: string;
    body: string;
    rates: {
        label: string;
        value: string;
    }[];
};
export declare function levels(raw?: string): number[] | null;
export declare function skillPage(a: Agent, lv: number[], cinema: boolean, requested: number, boost?: boolean): {
    name: string;
    items: Item[];
    page: number;
    pages: number;
    cinema: boolean;
    enhanced: boolean;
    hasBoost: boolean;
    level: string;
    section: string;
};
export declare function loadAgent(input: string): Promise<{
    version: string;
    data: Agent;
} | null>;
export {};
