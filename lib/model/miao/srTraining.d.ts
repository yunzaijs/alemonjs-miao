export declare function trainingGroups(name: string, full: boolean): {
    id: string;
    name: string;
    num: number;
    extra: number;
}[][];
export type MaterialUse = {
    id: string;
    name: string;
    promotion: number;
    skill: number | null;
    extra: number;
    num: number | null;
};
export declare function materialUse(tableName: string): {
    name: string;
    uses: MaterialUse[];
} | undefined;
