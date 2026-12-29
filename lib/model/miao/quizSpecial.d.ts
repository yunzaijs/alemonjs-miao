export declare const specialRoles: Map<string, {
    names: string[];
    dish: string;
    base: string;
}>;
export declare function languageQuestion(roster: string[]): {
    kind: "language";
    portrait: string;
    solution: string;
    options: string[];
    clue: string;
    hint: string;
    detail: string;
} | undefined;
export declare function modernFoodUrl(modules: {
    components?: {
        component_id: string;
        data: string;
    }[];
}[], dish: string): string;
export declare function foodUrl(html: string, dish: string): string;
export declare function dishArt(dish: string): Promise<string | undefined>;
