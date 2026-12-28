import { type Entry } from './wiki';
type Material = {
    name: string;
    icon: string;
    num: number;
};
type Details = {
    level: string;
    stats: string[];
    skill: string;
    materials: Material[];
};
export declare function selectEquipment(rows: Entry[], keyword: string): Entry[];
export declare function legacyEquipment(html: string, sr: boolean): Details;
export declare function newEquipment(modules: Array<{
    components: Array<{
        component_id: string;
        data: string;
    }>;
}>): Details;
export declare function lookupEquipment(text: string): Promise<string | {
    game: "gs" | "sr";
    type: string;
    name: string;
    icon: string;
    tags: string[];
    info: Details | null;
    parts: import("./wiki").Piece[];
    effects: string[];
}>;
export type Equipment = Exclude<Awaited<ReturnType<typeof lookupEquipment>>, string>;
export {};
