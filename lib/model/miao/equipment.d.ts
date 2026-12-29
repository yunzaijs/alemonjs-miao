import type { Alias } from './roleAlias.js';
import { type Entry } from './wiki';
type Material = {
    name: string;
    icon: string;
    num: number;
};
type Stage = {
    level: number;
    materials: Material[];
};
type Details = {
    stages: Stage[];
    level: string;
    stats: string[];
    skill: string;
    materials: Material[];
};
export declare function selectEquipment(rows: Entry[], keyword: string, game?: 'gs' | 'sr', custom?: Alias[]): Entry[];
export declare function legacyEquipment(html: string, sr: boolean): Details;
export declare function newEquipment(modules: Array<{
    components: Array<{
        component_id: string;
        data: string;
    }>;
}>): Details;
export declare function lookupEquipment(text: string, custom?: Alias[]): Promise<string | {
    game: "gs" | "sr";
    type: string;
    name: string;
    icon: string;
    tags: string[];
    info: Details | null;
    parts: import("./wiki").Piece[];
    effects: string[];
}>;
export declare function equipmentMax(data: Equipment): 90 | 80 | 70;
export declare function equipmentPlan(data: Equipment, levels: string): string | {
    promote?: boolean | undefined;
    promoted?: boolean | undefined;
    from: number;
    to: number;
    exp: number;
    mora: number | undefined;
    ore: number | undefined;
    caps: number[];
    materials: Material[];
};
export type EquipmentPlan = Exclude<ReturnType<typeof equipmentPlan>, string>;
export type Equipment = Exclude<Awaited<ReturnType<typeof lookupEquipment>>, string>;
export {};
