import type { Growth } from './growth';
export type Inventory = {
    status: 'ok';
    rows: {
        name: string;
        count: number;
    }[];
} | {
    status: 'unavailable';
};
export declare function inventoryForGrowth(d: Growth, userId: string, uid: string | null, query: unknown): Promise<Inventory | undefined>;
