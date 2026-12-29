import food from '@src/assets/gs/food.json';
import { cached } from './wiki';
type Ingredient = { name: string; num: number; icon?: string };
export type Recipe = { title: string; tag: string; meta: string; items: Ingredient[]; footer: string };
export function cook(name: string, num: number): Recipe | string {
  const entry = food.foods.find(f => f.name === name);

  if (!entry) {
    const close = food.foods.filter(f => f.name.includes(name) || f.chef === name).slice(0, 8);

    return close.length ? '请指定完整菜名 · ' + close.map(x => x.name).join('、') : '未找到料理，请尝试 /喵喵食物图鉴 甜甜花酿鸡';
  }

  return {
    title: name,
    tag: entry.kind,
    meta: entry.star + ' 星 · ' + num + ' 份' + (entry.chef ? ' · ' + entry.chef + ' 的特色料理' : ''),
    items: entry.recipe.map(x => ({ ...x, num: x.num * num })),
    footer: food.source + ' · 基础配方，不计烹饪加成及特殊产出概率'
  };
}
async function furniture(suffix = '') {
  const response = await fetch('https://gi.yatta.moe/api/v2/chs/furniture' + suffix, { redirect: 'error', signal: AbortSignal.timeout(9500) });

  if (!response.ok) {
    throw Error('unavailable');
  }
  const value = (await response.json()).data;

  if (!value) {
    throw Error('empty');
  }

  return value;
}
export async function furnishing(name: string, num: number): Promise<Recipe | string> {
  const index = await cached('furniture', 86400000, async () => Object.values((await furniture()).items as Record<string, { name: string; id: number }>).map(({ id, name }) => ({ id, name }))
  );
  const selected = index?.find(x => x.name === name || String(x.id) === name);

  if (!selected || !Number.isSafeInteger(selected.id)) {
    const matches = index?.filter(x => x.name.includes(name)).slice(0, 6);

    return matches?.length ? '请指定完整名称或编号\n' + matches.map(x => x.name + ' · ' + x.id).join('\n') : '未找到该摆设，请检查名称或稍后重试。';
  }
  const d = await cached('furniture-' + selected.id, 604800000, async () => {
    const item = await furniture('/' + selected.id);

    if (item.id !== selected.id) {
      throw Error('wrong id');
    }

    return Object.values(item.recipe?.input ?? {}).map(x => {
      const { name, count } = x as { name: string; count: number };

      if (typeof name !== 'string' || !Number.isSafeInteger(count) || count <= 0) {
        throw Error('invalid');
      }

      return { name, num: count };
    });
  });

  if (!d?.length) {
    return '资料中没有此摆设的制作配方。';
  }

  return {
    title: selected.name,
    tag: '家具预算',
    meta: '制作 ' + num + ' 件',
    items: d.map(x => ({ ...x, num: x.num * num })),
    footer: 'Yatta 摆设资料 · 未扣除库存'
  };
}
