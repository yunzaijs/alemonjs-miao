import { type Greeting } from './birthdaySource';
export type Puzzle = {
    url: string;
    post: string;
    date: string;
    x: number;
    y: number;
};
export declare function latestGreetings(items: Greeting[]): Greeting[];
export declare function greetings(): Promise<Greeting[]>;
export declare function puzzleArt(puzzle: Puzzle): Promise<string | undefined>;
export declare function choosePuzzle(names: Set<string>): Promise<{
    name: string;
    puzzle: {
        url: string;
        post: string;
        date: string;
        x: number;
        y: number;
    };
} | undefined>;
