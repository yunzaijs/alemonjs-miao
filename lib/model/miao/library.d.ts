import { publicTraits } from './libraryFilter.js';
import { type Alias } from './roleAlias.js';
type Game = 'gs' | 'sr';
type Entry = {
    features?: ReturnType<typeof publicTraits>;
    name: string;
    tags: string[];
    star: number;
    materials: string[];
    cv: string[];
    birth: string;
    skills: string[];
    constellations: string[];
    lines: string[];
    stats: string[];
};
export declare function characterTable(game: Game): Entry[];
export declare function validBirthday(raw: string): string;
export declare function actors(raw: string): string[];
export declare const actorKey: (v: string) => string;
export declare function libraryQuery(text: string, custom?: Alias[]): {
    game: Game;
    mode: string;
    term: string;
    compare: boolean;
    base: string;
    hint: string;
    page: number;
    pages: number;
    total: number;
    items: {
        role: Entry;
        detail: string;
    }[];
};
export type LibraryData = ReturnType<typeof libraryQuery>;
export {};
