type Game = 'gs' | 'sr';
export declare const languages: readonly ["中", "日", "英", "韩"];
type Lang = (typeof languages)[number];
type Line = {
    index: number;
    title: string;
    text: string;
    links: Partial<Record<Lang, string>>;
};
type Info = {
    contents?: {
        text: string;
    }[];
    rpg_new_tmp_content?: {
        modules?: {
            components?: {
                componentId: string;
                data: string;
            }[];
        }[];
    };
};
export declare function allowed(value?: string): string;
export declare function parseVoices(game: Game, info: Info): {
    rows: Line[];
    names: Partial<Record<"日" | "中" | "英" | "韩", string>>;
};
export declare function loadVoices(game: Game, name: string): Promise<{
    rows: Line[];
    names: Partial<Record<"日" | "中" | "英" | "韩", string>>;
} | null>;
export declare function voice(text: string, source?: typeof loadVoices): Promise<string | {
    game: Game;
    name: string;
    star: number;
    lang: "日" | "中" | "英" | "韩";
    cv: string;
    term: string;
    total: number;
    count: number;
    rows: Line[];
    page: number;
    pages: number;
    selected: Line | undefined;
}>;
export type VoiceReport = Exclude<Awaited<ReturnType<typeof voice>>, string>;
export {};
