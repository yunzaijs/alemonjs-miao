import { type GachaItem } from './gachaLog';
type Game = 'gs' | 'sr';
type Draw = GachaItem & {
    faceImg?: string;
};
type Pools = Record<number, GachaItem[]>;
type ReportRow = {
    title: string;
    desc: string;
    amount: number;
    art: Draw[];
    flag?: string;
    bar?: number;
};
export declare function pullReport(game: Game, pools: Pools, text: string, pool?: number): {
    game: Game;
    mode: string;
    metrics: [string, string | number][];
    caption: string;
    version: string | undefined;
    items: ReportRow[];
    page: number;
    pages: number;
    buttons: [string, string][];
    label: string;
    title: string;
    tag: string;
    unit: string;
    foot: string;
};
export type PullReport = ReturnType<typeof pullReport>;
export declare function prepareReport(data: PullReport): Promise<void>;
export {};
