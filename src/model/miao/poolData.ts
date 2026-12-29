import pools from '@src/assets/character/poolHistory.json';
import type { Game } from './roleAlias';

export const instant = (value: string) => Date.parse(value.replace(' ', 'T') + '+08:00');
export type PoolRecord = (typeof pools.gs)[number];
export const poolFields = ['char5', 'char4', 'weapon5', 'weapon4'] as const;
// 保留上游档案原文，历史查询与间隔统计共用校正后的装备名。
export function poolName(game: Game, name: string) {
  if (game === 'gs' && name === '流浪晚星') {
    return '流浪的晚星';
  }
  if (game === 'sr' && name === '欢迎来的银河城') {
    return '欢迎来到银河城';
  }

  return name;
}
const archives: Partial<Record<Game, PoolRecord[]>> = {};

export function poolRecords(game: Game) {
  return (archives[game] ??= pools[game].map(row => ({
    ...row,
    weapon4: row.weapon4.map(name => poolName(game, name)),
    weapon5: row.weapon5.map(name => poolName(game, name))
  })));
}
const first: Partial<Record<Game, Record<string, string>>> = {};

export function firstPool(game: Game) {
  if (!first[game]) {
    const versions: Record<string, string> = {};

    // 从新到旧遍历，最后一次赋值为最早的普通活动池。
    for (const row of poolRecords(game)) {
      if (!row.mix) {
        for (const name of [...row.char5, ...row.char4]) {
          versions[name] = row.version;
        }
      }
    }
    first[game] = versions;
  }

  return first[game];
}
