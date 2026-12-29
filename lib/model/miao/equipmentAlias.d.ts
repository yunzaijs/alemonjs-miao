import { type Alias, type Game } from './roleAlias.js';
export declare function equipmentNames(game: Game, input: string, owner?: string, custom?: Alias[]): string[];
export declare function equipmentAliasRows(game: Game, term: string, custom?: Alias[]): {
    name: string;
    words: string[];
    icon: string;
    available: boolean;
}[];
export declare function signatureAliases(event: {
    Platform: string;
    BotId?: string;
    Target?: {
        BotId?: string;
    };
}, text: string): never[] | Promise<never[] | Alias[]>;
