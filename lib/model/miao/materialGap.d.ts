type Need = {
    id: string;
    name: string;
    icon?: string;
    num: number;
};
type Stock = {
    id: string;
    amount: number;
};
export interface StockSnapshot {
    roleId: number;
    items: Stock[];
    isCurrent: () => Promise<boolean>;
}
export declare function stockRoleId(name: string): number;
export declare function materialGap(name: string, needs: Need[][], snapshot: Pick<StockSnapshot, 'roleId' | 'items'>): {
    rows: {
        id: string;
        name: string;
        icon: string | undefined;
        num: number;
        owned: number | undefined;
        gap: number | undefined;
    }[];
    known: number;
    enough: number;
    lacking: number;
    unknown: number;
} | undefined;
export type MaterialGap = NonNullable<ReturnType<typeof materialGap>>;
export declare function remainingTraining(name: string, args: string): string | {
    counts: Record<string, number>;
    label: string;
    skills: {
        name: string;
        from: number;
        to: number;
    }[];
};
export type TrainingPlan = Exclude<ReturnType<typeof remainingTraining>, string>;
export {};
