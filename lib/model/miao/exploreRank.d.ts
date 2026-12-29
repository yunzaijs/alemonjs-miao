import { type Scope, type GroupBoard } from './groupBoard';
export declare const categories: {
    readonly gsChest: "宝箱";
    readonly gsAchievement: "成就";
};
type Mode = keyof typeof categories;
export type ExplorationBoard = GroupBoard<Mode>;
export type Reader = (userId: string, mode: Mode) => Promise<{
    uid: string;
    mode: Mode;
    score: number;
} | undefined>;
export declare function exploreBoard(e: Scope, mode: Mode, action: string, read: Reader): Promise<string | GroupBoard<"gsChest" | "gsAchievement">>;
export declare function resetExploreRank(e: Scope): Promise<number>;
export {};
