export declare function characterMeta(input: string): import("./characters.js").CharacterMeta | undefined;
export declare function reportArt<T extends {
    name: string;
    avatar?: string;
}>(rows: T[], kind?: 'gs' | 'sr' | 'weapon' | 'lightCone' | 'railMaterial'): Promise<(T & {
    faceImg: string | undefined;
})[]>;
export declare function reportBanner(records: {
    banner?: string;
    version: string;
    title?: string;
}[]): Promise<{
    src: string | undefined;
    version: string;
    title: string | undefined;
} | undefined>;
export declare function reportPage<T>(text: string, items: T[], size: number): {
    items: T[];
    page: number;
    pages: number;
    buttons: [string, string][];
    label: string;
};
