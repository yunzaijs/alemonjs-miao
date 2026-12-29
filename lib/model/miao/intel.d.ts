import { type Game } from './roleAlias';
import type { QuizView, Session } from './quiz';
type Profile = {
    name: string;
    values: string[];
};
type Cell = {
    label: string;
    value: string;
    state: 'same' | 'near' | 'different' | 'unknown';
    arrow: string;
};
type Entry = {
    name: string;
    cells: Cell[];
};
export type IntelView = {
    rows: Entry[];
    remaining: number;
    suggestions: string[];
    limit: number;
    target?: Entry;
};
export type IntelRound = {
    mode: '情报猜角色';
    solution: string;
    guesses: string[];
    id: string;
    expires: number;
    owner: string;
};
export declare function profiles(game: Game): Profile[];
export declare function compareIntel(label: string, value: string, answer: string): Cell;
export declare function intelView(game: Game, round: IntelRound, ended: boolean): IntelView;
export declare function playIntel(e: Session, key: string, raw: string, round: IntelRound, game: Game, mode: string, term: string, seconds: number, privateChat: boolean): Promise<QuizView | string>;
export {};
