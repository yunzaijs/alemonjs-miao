type Game = 'gs' | 'sr';
type Kind = 'skills' | 'constellations';
interface Session {
    Platform: string;
    BotId?: string;
    UserId: string;
    SpaceId?: string;
    ChannelId?: string;
    GuildId?: string;
    IsPrivate?: boolean;
    IsMaster?: boolean;
    name: string;
    Target?: {
        scope: string;
        targetId: string;
        BotId?: string;
    };
}
type Prompt = {
    kind: Kind;
    clue: string;
    solution: string;
    hint: string;
    detail: string;
    options: string[];
};
export declare const rules: string[];
export type QuizView = {
    game: Game;
    status: '出题' | '提示' | '答对了' | '答案' | '帮助';
    mode: string;
    clue: string;
    id: string;
    options: string[];
    answer?: string;
    hint?: string;
    seconds: number;
};
export declare function quizKey(e: Session, game: Game): string | undefined;
export declare function questions(game: Game, kind: Kind): Omit<Prompt, "options">[];
export declare function question(game: Game, mode: string): Prompt | undefined;
export declare function quiz(e: Session, text: string): Promise<QuizView | string>;
export {};
