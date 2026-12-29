export declare function enemyValues(input: string, defaultLevel?: number): string | {
    title: string;
    level: number;
    hp: {
        text: string;
        formula: string;
    };
    atk: {
        text: string;
        formula: string;
    };
    buffs: {
        label: string;
        hp: number;
        atk: number;
    }[];
};
