type Icon = {
    name: string;
    icon?: string;
};
type Prepare = (items: Icon[], kind?: 'gs' | 'sr' | 'material' | 'railMaterial') => Promise<void>;
export declare function guideRequest(text: string): {
    readonly game: "gs" | "sr";
    readonly name: string;
    readonly tab: string;
    readonly buttons: [string, string][];
    readonly personal: boolean;
    readonly progress: string;
    readonly gs: import("./characters.js").CharacterMeta | undefined;
} | null;
export declare function characterGuide(request: NonNullable<ReturnType<typeof guideRequest>>, prepare?: Prepare, lookup?: (game: 'gs' | 'sr', name: string) => Promise<number | undefined>): Promise<{
    name: string;
    game: "gs" | "sr";
    gsData: import("./gsData.js").GsCharacterData | undefined;
    srData: import("./srData.js").SrCharacterData | undefined;
    training: {
        icon: string;
        id: string;
        name: string;
        num: number;
        extra: number;
    }[][] | undefined;
    materialIcons: Record<string, string>;
    faceImg: string | undefined;
    element: string | undefined;
    weaponType: string | undefined;
    rarity: number | undefined;
    elementIcon: string | undefined;
    pathIcon: string | undefined;
}>;
export {};
