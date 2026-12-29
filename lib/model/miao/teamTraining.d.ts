type Training = {
    name: string;
    level?: number;
    weaponLevel?: number;
    rank?: number;
    boosted: boolean;
    skills: {
        id?: number;
        level?: number;
    }[];
};
export declare function originalTalents(row: Training): number[] | undefined;
export declare function teamRoster(userId: string, refresh: boolean): Promise<any>;
export {};
