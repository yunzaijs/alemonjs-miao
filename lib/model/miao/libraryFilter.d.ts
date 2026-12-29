import type { GsCharacterData } from './gsData.js';
export declare function publicTraits(c: GsCharacterData): {
    region: string;
    mains: string[][];
    gender: string;
    capabilities: string[];
    ascension: string;
};
type Info = {
    name: string;
    tags: string[];
    star: number;
    features?: ReturnType<typeof publicTraits>;
};
export declare function publicFilter(all: Info[], term: string, resolve?: (word: string) => string | undefined): {
    error: string;
    matches: () => boolean;
    compare: () => number;
} | {
    error: undefined;
    matches: (role: Info) => boolean;
    compare: (left: Info, right: Info) => number;
};
export {};
