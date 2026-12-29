type Scope = {
    Platform: string;
    BotId?: string;
    Target?: {
        BotId?: string;
    };
};
export declare function coverKey(event: Scope, game: string, name: string): string;
export declare function attachment(url: string): Promise<string>;
export declare function validateArt(bytes: Buffer, original?: boolean): Promise<string>;
export declare function editCover(key: string, op: 'add' | 'select' | 'delete', slot: string, value: string): Promise<string>;
export declare function covers(key: string): Promise<{
    slot: string;
    src: string;
    active: boolean;
    id: string;
}[]>;
export declare function activeCover(key: string): Promise<string | undefined>;
export {};
