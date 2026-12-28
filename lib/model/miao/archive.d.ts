import { enemy, type Entry } from './wiki';
type Row = Entry & {
    note: string;
};
type Game = 'gs' | 'sr';
export type ArchiveData = {
    game: Game;
    title: string;
    meta: string;
    header: string;
    rows: Row[];
    page: number;
    pages: number;
    total: number;
    base: string;
    hint: string;
    progress?: number;
    body?: string;
    monster?: NonNullable<Awaited<ReturnType<typeof enemy>>>['info'];
};
export declare function resolveMarks(rows: Entry[], arg: string): {
    ids: string[];
    missed: string[];
};
export declare function archiveQuery(text: string, user: string): Promise<ArchiveData>;
export {};
