import { type loadAgent } from './zzzSkill';
export type AgentRow = {
    id: string;
    name: string;
    full: string;
    level: string;
    rank: string;
    camp: string;
    profession: string;
    chosen: boolean;
};
type Stat = {
    rolls?: number;
    id?: string;
    base?: string;
    name: string;
    value: string;
};
export type Panel = AgentRow & {
    properties: Stat[];
    weapon: {
        id?: number;
        name: string;
        level: string;
        star: string;
        stats: Stat[];
    } | null;
    skills: {
        type: string;
        level: string;
    }[];
    disks: {
        setId?: number;
        rarity?: string;
        name: string;
        slot: string;
        level: string;
        main: Stat[];
        subs: Stat[];
    }[];
};
export type PanelSource = {
    rows: AgentRow[];
    current: () => Promise<boolean>;
    detail: (id: string) => Promise<Panel>;
};
export declare function resolveAgent(rows: AgentRow[], name: string): AgentRow | undefined;
export declare function panelSkills(panel: Panel): {
    name: string;
    level: string;
}[];
type AgentData = NonNullable<Awaited<ReturnType<typeof loadAgent>>>;
export declare function defenseScenario(panel: Panel, kind: string, ignore?: number, resist?: number): {
    factor: number;
    info: string;
};
export declare function ellenBuffs(panel: Panel): {
    info: string;
    crit: number;
    forHit(title: string, label: string): {
        extra: number;
        ignore: number;
        resist: number;
        boost: number;
    };
} | null;
export declare function fullBuffs(panel: Panel): {
    info: string;
    crit: number;
    attack: number;
    forHit(title: string, label: string): {
        extra: number;
        boost: number;
        ignore: number;
        resist: number;
    };
} | null;
export declare function estimate(panel: Panel, agent: AgentData | null, kind?: string): {
    result: {
        section: string;
        title: string;
        label: string;
        rate: string;
        base: number;
        crit: number;
        mean: number;
    }[];
    reason: string;
};
export declare function slicePage<T>(items: T[], page: number, size: number): {
    page: number;
    pages: number;
    items: T[];
};
export {};
