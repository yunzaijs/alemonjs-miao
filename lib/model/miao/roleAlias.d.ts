export declare const gameNames: {
    gs: string;
    sr: string;
};
export type Game = keyof typeof gameNames;
export type Alias = {
    game: Game;
    name: string;
    alias: string;
    custom: boolean;
};
export declare function scopeKey(platform: string, bot: string): string;
export declare function customAliases(scope: string): Promise<Alias[]>;
export declare function findAliases(term: string, game: Game | undefined, custom: Alias[]): Alias[];
export declare function roleAliases(role: Alias, custom: Alias[]): Alias[];
export declare function editAliases(scope: string, master: boolean, role: Alias, words: string[] | null): Promise<string>;
declare const queries: readonly ["materialGuide", "updateMaterial", "voice", "gsRoleGuide", "signature", "roleSample", "srDragon", "srShield", "srMatrix", "srSupport", "srHealing", "srWeaponDetail", "weaponCompare", "gearChange", "profileDetail", "groupTop", "rankList", "srGuide", "growth", "srPromotion", "charWiki", "charMaterial", "atlas", "banner"];
export type Hit = {
    game: Game;
    text: string;
    route: (typeof queries)[number];
};
export declare function resolveAliasQuery(input: string, custom: Alias[]): Hit[];
export {};
