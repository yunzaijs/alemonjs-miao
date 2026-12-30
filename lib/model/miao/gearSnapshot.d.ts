import { type Scope } from './profileBackup';
import { fetchProfile, type ProfileData, type ProfileAvatar } from './enka';
type GetUid = () => Promise<string | undefined | null>;
type Frame = {
    at: string;
    avatars: ProfileAvatar[];
};
export type Snapshot = Frame & {
    id: string;
    name: string;
    auto: boolean;
};
declare function equipment(a: ProfileAvatar, pos: number): {
    id?: number;
    stats?: import("./enka").ArtifactSubstat[];
    name: string;
    icon: string;
    level: number;
    rarity: number;
    affix: number;
    promotion?: number;
} | import("./enka").ArtifactData | undefined;
type Gear = ReturnType<typeof equipment>;
export declare function gearChanges(before: ProfileAvatar[], now: ProfileAvatar[]): {
    name: string;
    rarity: number;
    id: number;
    visible: boolean;
    changes: {
        pos: number;
        target: Gear;
        worn: Gear;
        holders: string[];
    }[];
}[];
export declare function gearText(x: Gear, names: Record<string, string>, detail: boolean, other?: Gear): string;
export declare function latestGrowthAvatar(scope: Scope, getUid: GetUid, name: string): Promise<{
    avatar: ProfileAvatar;
    at: string | undefined;
    uid: string;
} | undefined>;
export declare function autoSnapshot(scope: Scope, profile: ProfileData, getUid: GetUid): Promise<"" | "当前 UID 已切换，请重新操作。" | "快照空间已满，请先清理旧快照。" | "快照已变化，请重新查询。" | undefined>;
export declare function findSnapshot(list: Snapshot[], input: string): Snapshot | undefined;
export declare function snapshot(scope: Scope, getUid: GetUid, op: string, args: string, fetcher?: typeof fetchProfile): Promise<string | {
    readonly kind: "uid";
    uid?: undefined;
    readonly label?: undefined;
    name?: undefined;
    readonly ticket?: undefined;
    readonly command?: undefined;
    readonly item?: undefined;
    readonly detail?: undefined;
    readonly filters?: undefined;
    rows?: undefined;
    readonly avatars?: undefined;
    readonly notice?: undefined;
    readonly baseline?: undefined;
    readonly list?: undefined;
} | {
    readonly kind: "confirm";
    readonly uid: string;
    readonly label: "覆盖";
    readonly name: string;
    readonly ticket: string;
    readonly command: string;
    readonly item?: undefined;
    readonly detail?: undefined;
    readonly filters?: undefined;
    rows?: undefined;
    readonly avatars?: undefined;
    readonly notice?: undefined;
    readonly baseline?: undefined;
    readonly list?: undefined;
} | {
    readonly ticket: string;
    readonly kind: "confirm";
    readonly uid: string;
    readonly label: "删除";
    readonly name: string;
    readonly command: string;
    readonly item?: undefined;
    readonly detail?: undefined;
    readonly filters?: undefined;
    rows?: undefined;
    readonly avatars?: undefined;
    readonly notice?: undefined;
    readonly baseline?: undefined;
    readonly list?: undefined;
} | {
    readonly kind: "diff";
    readonly uid: string;
    readonly item: Snapshot;
    readonly detail: boolean;
    readonly filters: string[];
    readonly rows: {
        name: string;
        rarity: number;
        id: number;
        visible: boolean;
        changes: {
            pos: number;
            target: Gear;
            worn: Gear;
            holders: string[];
        }[];
    }[];
    readonly label?: undefined;
    name?: undefined;
    readonly ticket?: undefined;
    readonly command?: undefined;
    readonly avatars?: undefined;
    readonly notice?: undefined;
    readonly baseline?: undefined;
    readonly list?: undefined;
} | {
    readonly kind: "view";
    readonly uid: string;
    readonly item: Snapshot;
    readonly avatars: ProfileAvatar[];
    readonly label?: undefined;
    name?: undefined;
    readonly ticket?: undefined;
    readonly command?: undefined;
    readonly detail?: undefined;
    readonly filters?: undefined;
    rows?: undefined;
    readonly notice?: undefined;
    readonly baseline?: undefined;
    readonly list?: undefined;
} | {
    readonly kind: "list";
    readonly uid: string;
    readonly notice: string;
    readonly baseline: boolean;
    readonly list: Snapshot[];
    readonly label?: undefined;
    name?: undefined;
    readonly ticket?: undefined;
    readonly command?: undefined;
    readonly item?: undefined;
    readonly detail?: undefined;
    readonly filters?: undefined;
    rows?: undefined;
    readonly avatars?: undefined;
}>;
export {};
