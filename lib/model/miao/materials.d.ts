export declare const packs: {
    gs: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    sr: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    icons: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
};
export type Pack = keyof typeof packs;
export declare const keys: Pack[];
export declare function installed(key: Pack): boolean;
export declare function imageData(key: Pack, path: string): string | undefined;
export declare function resolveIcon(name: string): string;
export declare function sources(mirrors: unknown): string[];
export declare function installMaterials(key: Pack, mirrors?: unknown): Promise<string>;
