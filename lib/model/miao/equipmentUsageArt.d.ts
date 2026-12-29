import type { equipmentUsage } from './lelaerApi.js';
export declare function setParts(name: string): {
    name: string;
    label: string;
}[];
export declare function equipmentUsageArt(record: NonNullable<Awaited<ReturnType<typeof equipmentUsage>>>): Promise<{
    weapons: {
        name: string;
        rate: number;
        icons: string[];
    }[];
    sets: {
        name: string;
        rate: number;
        icons: string[];
    }[];
    update: string;
    version: string;
    name: any;
    avatar: any;
    star: number;
    count: number;
    avg: number;
    rates: number[];
    faceImg: string | undefined;
}>;
