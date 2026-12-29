import { type ReportTransfer } from './materialMirrors.js';
import { type ArtGame } from './artworkKeys.js';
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
    common: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    gsRole: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    gsEquip: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    gsItem: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    gsArt: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    srRole: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    srEquip: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    srItem: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    srArt: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    zzzRole: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    zzzEquip: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    zzzItem: {
        label: string;
        branch: string;
        revision: string;
        count: number;
        size: string;
        digest: string;
    };
    zzzArt: {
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
type Manifest = {
    key: Pack;
    version: number;
    count: number;
    digest: string;
    size: string;
};
export declare function currentPack(key: Pack): Manifest;
export declare function installed(key: Pack): boolean;
export declare function publishedPack(key: Pack): Manifest;
export declare function artwork(game: ArtGame, type: string, name: string, detail?: string): string | undefined;
export declare function imageData(key: Pack, path: string): string | undefined;
export declare function resolveIcon(name: string): string;
export declare function sources(mirrors: unknown): string[];
export declare function checkMaterials(key: Pack): Promise<string>;
export declare function bundled(key: Pack): Manifest | undefined;
export declare function materialFailure(error: unknown): string;
type DownloadOptions = {
    automatic?: boolean;
    report?: ReportTransfer;
};
export declare function installMaterials(key: Pack, mirrors?: unknown, update?: boolean, repair?: boolean, options?: DownloadOptions): Promise<string>;
export declare function uninstallMaterials(key: Pack): Promise<string>;
export declare function materialSelection(action?: string, arg?: string): Pack[];
export {};
