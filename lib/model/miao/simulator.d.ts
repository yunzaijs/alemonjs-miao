import { type Piece } from './wiki';
export declare const slots: string[];
type Random = () => number;
type Roll = {
    key: string;
    amount: number;
};
export type Simulation = {
    domain?: string;
    id: string;
    set: string;
    piece: Piece;
    key: string;
    initial: number;
    rolls: Roll[];
};
export declare function createSimulation(set: string, piece: Piece, random?: Random): Simulation;
export declare function enhance(s: Simulation, all?: boolean, random?: Random): {
    rolls: Roll[];
    domain?: string;
    id: string;
    set: string;
    piece: Piece;
    key: string;
    initial: number;
};
export declare function describe(s: Simulation): {
    domain: string | undefined;
    art: {
        pos: number;
        name: string;
        setName: string;
        icon: string;
        rarity: number;
        level: number;
        mainKey: string;
        mainName: string;
        mainValue: string;
        subStats: {
            key: string;
            name: string;
            value: string;
            rolls: number;
        }[];
    };
    weighted: number;
    cv: number;
    history: {
        level: number;
        name: string;
        value: string;
    }[];
    slot: string;
    initial: number;
};
export declare function simulate(text: string, user: string): Promise<string | {
    domain: string | undefined;
    art: {
        pos: number;
        name: string;
        setName: string;
        icon: string;
        rarity: number;
        level: number;
        mainKey: string;
        mainName: string;
        mainValue: string;
        subStats: {
            key: string;
            name: string;
            value: string;
            rolls: number;
        }[];
    };
    weighted: number;
    cv: number;
    history: {
        level: number;
        name: string;
        value: string;
    }[];
    slot: string;
    initial: number;
}>;
export {};
