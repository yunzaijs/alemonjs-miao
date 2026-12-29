import costs from '@src/assets/sr/trainingCosts.json';
import items from '@src/assets/sr/items/index.js';
import { growth, traceNodes } from './growth.js';
import { rawSrCharacter } from './srData.js';
import { srTableName } from './srNames.js';

function unlockCosts(name: string): Record<string, number> {
  const raw = rawSrCharacter(name);

  if (raw?.unlockCosts) {
    return raw.unlockCosts;
  }
  const sums: Record<string, number> = {};

  for (const node of traceNodes(raw).values()) {
    if (node.levels.length !== 1) {
      continue;
    }
    for (const item of node.levels[0].materials) {
      sums[item.id] = (sums[item.id] ?? 0) + item.num;
    }
  }

  return sums;
}

const groups: Record<string, number[][][]> = costs;
const names = new Map<string, string>();

for (const name of Object.keys(groups)) {
  if (!names.has(srTableName(name))) {
    names.set(srTableName(name), name);
  }
}

export function trainingGroups(name: string, full: boolean) {
  const unlock = full ? unlockCosts(name) : {};

  return groups[name]?.map(series => series.map(([id, num]) => ({
      id: String(id),
      name: items[id].name,
      num: num + (unlock[id] ?? 0),
      extra: unlock[id] ?? 0
    }))
  );
}

export type MaterialUse = { id: string; name: string; promotion: number; skill: number | null; extra: number; num: number | null };
const cache = new Map<string, MaterialUse[]>();

export function materialUse(tableName: string) {
  const name = names.get(tableName);

  if (!name) {
    return;
  }
  let uses = cache.get(name);

  if (!uses) {
    const promotion = new Map<string, number>();

    for (const stage of rawSrCharacter(name)?.materials ?? []) {
      for (const item of stage) {
        promotion.set(String(item.id), (promotion.get(String(item.id)) ?? 0) + item.num);
      }
    }
    uses = trainingGroups(name, true)
      .flat()
      .map(item => {
        const asc = promotion.get(item.id) ?? 0;

        return { ...item, promotion: asc, skill: item.num - item.extra - asc };
      });
    const budget = growth('sr', name, '');
    const asc = promotion.get('2') ?? 0;
    const extra = unlockCosts(name)['2'] ?? 0;
    const money = typeof budget === 'string' || budget.promotionOnly ? null : budget.money;

    uses.push({ id: '2', name: '信用点', promotion: asc, extra, skill: money === null ? null : money - asc, num: money === null ? null : money + extra });
    cache.set(name, uses);
  }

  return { name, uses };
}
