// 只检查展示柜中实际穿戴的装备；空槽合法，不能把缺失词条补成 0 分。
export function integer(value: unknown, min: number, max: number) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}
export function validStats(value: unknown) {
  return value === undefined || (!!value && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(Number.isFinite));
}
interface Stat {
  field?: string;
  mainPropId?: string;
  appendPropId?: string;
  value?: number;
  statValue?: number;
}
export function validPiece(gs: boolean, slot: number, slots: Set<number>, rarity: number, level: number, main: Stat, subs: Stat[] = []) {
  if (!integer(slot, 1, gs ? 5 : 6) || slots.has(slot) || !integer(rarity, 1, 5)) {
    return false;
  }
  if (!integer(level, 0, gs ? [0, 4, 4, 12, 16, 20][rarity] : 3 * rarity)) {
    return false;
  }
  if (!Array.isArray(subs) || subs.length > 4) {
    return false;
  }
  const keys = new Set<string>();

  for (const [i, stat] of [main, ...subs].entries()) {
    const key = gs ? (i ? stat?.appendPropId : stat?.mainPropId) : stat?.field;
    const value = gs ? stat?.statValue : stat?.value;

    if (typeof key !== 'string' || !key.trim() || keys.has(key) || typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      return false;
    }
    keys.add(key);
  }
  slots.add(slot);

  return true;
}
