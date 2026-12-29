type Ingredient = {
    name: string;
    num: number;
    icon?: string;
};
export type Recipe = {
    title: string;
    tag: string;
    meta: string;
    items: Ingredient[];
    footer: string;
};
export declare function cook(name: string, num: number): Recipe | string;
export declare function furnishing(name: string, num: number): Promise<Recipe | string>;
export {};
