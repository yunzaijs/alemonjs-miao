import * as legacy from './legacyMaterials.js';
type Service = typeof legacy & {
    reportMissing?: (feature: string, game: string, type: string, name?: string, id?: string | number) => void;
};
export type Pack = legacy.Pack;
export declare let sharedMaterials: Service | undefined;
export declare let packs: {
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
}, keys: ("gs" | "sr" | "common" | "gsRole" | "gsEquip" | "gsItem" | "gsArt" | "srRole" | "srEquip" | "srItem" | "srArt" | "zzzRole" | "zzzEquip" | "zzzItem" | "zzzArt" | "icons")[], currentPack: typeof legacy.currentPack, installed: typeof legacy.installed, publishedPack: typeof legacy.publishedPack, artwork: typeof legacy.artwork, imageData: typeof legacy.imageData, resolveIcon: typeof legacy.resolveIcon, sources: typeof legacy.sources, checkMaterials: typeof legacy.checkMaterials, bundled: typeof legacy.bundled, materialFailure: typeof legacy.materialFailure, installMaterials: typeof legacy.installMaterials, uninstallMaterials: typeof legacy.uninstallMaterials, materialSelection: typeof legacy.materialSelection;
export declare function connectMaterials(mhy: object): void;
export {};
