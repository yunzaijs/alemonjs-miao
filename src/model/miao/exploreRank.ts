import { runBoard, resetBoard, type Scope, type GroupBoard } from './groupBoard';
export const categories = { gsChest: '宝箱', gsAchievement: '成就' } as const;
type Mode = keyof typeof categories;
export type ExplorationBoard = GroupBoard<Mode>;
export type Reader = (userId: string, mode: Mode) => Promise<{ uid: string; mode: Mode; score: number } | undefined>;
export function exploreBoard(e: Scope, mode: Mode, action: string, read: Reader) {
  return runBoard(
    e,
    mode,
    action,
    async (id, m) => {
      const d = await read(id, m);

      if (!d || !/^\d{9,10}$/.test(d.uid) || !Number.isSafeInteger(d.score) || d.score < 0) {
        return;
      }

      return { ...d, start: 0, end: 0 };
    },
    d => ({ values: [d.score], label: String(d.score), detail: '' }),
    'gs'
  );
}
export function resetExploreRank(e: Scope) {
  return resetBoard(e, 'gs', categories);
}
