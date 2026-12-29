import { GS_CHARACTERS } from './characters';
import type { Growth } from './growth';

export type Inventory = { status: 'ok'; rows: { name: string; count: number }[] } | { status: 'unavailable' };

export async function inventoryForGrowth(d: Growth, userId: string, uid: string | null, query: unknown): Promise<Inventory | undefined> {
  if (d.game !== 'gs' || !uid || typeof query !== 'function') {
    return;
  }
  const avatarId = Number(Object.keys(GS_CHARACTERS).find(id => GS_CHARACTERS[Number(id)].name === d.name));

  if (!avatarId) {
    return;
  }
  // 米游社计算器通过下一级区分已突破的等级节点；武器不属于角色材料。
  const levels = (values: number[], index: number) => [Math.min(90, values[0] + Number(d.promoted[index])), ...values.slice(2)];
  const from = levels(d.from, 0),
    to = levels(d.to, 1);

  if (!from.some((value, i) => value < to[i])) {
    return;
  }
  try {
    return await query({ userId, uid, avatarId, from, to });
  } catch {
    return { status: 'unavailable' };
  }
}
