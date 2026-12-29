import { type PanelSource } from './zzzPanel';
export declare function targets(text: string): string[];
export declare function batchPanels(source: PanelSource, names: string[]): Promise<{
    name: string;
    error: string;
    icon: string;
    id: string;
    level: string;
    rank: string;
    weapon: string;
    attack: string;
    crit: string;
    score: string;
}[]>;
export type BatchRows = Awaited<ReturnType<typeof batchPanels>>;
