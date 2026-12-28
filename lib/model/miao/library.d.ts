type Game = 'gs' | 'sr';
type Entry = {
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
export declare function libraryQuery(text: string): {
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
