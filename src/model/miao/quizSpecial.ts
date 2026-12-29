import { getArtworkLoader } from '@src/model/miao/artwork.js';
import data from '@src/assets/character/quizSpecial.json';
import { GS_FACE } from '@src/assets/character/index.js';
import { cached, catalog, request, modernPage } from './wiki';
import { randomInt } from 'node:crypto';
import * as mhy from 'alemonjs-mhy';

const norm = (s: string) => s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·・▪]/g, '');
const owners = new Map<string, Set<string>>();

export const specialRoles = new Map(data.rows.map(row => [row.names[0], row]));
for (const { names } of data.rows) {
  for (const name of names) {
    const id = norm(name);

    if (!owners.has(id)) {
      owners.set(id, new Set());
    }
    owners.get(id)!.add(names[0]);
  }
}
const labels = ['简中', '英语', '日语', '韩语', '俄语', '繁中', '德语', '西班牙语', '法语', '印尼语', '葡萄牙语', '泰语', '越南语'];

function pick<T>(items: T[]) {
  return items[randomInt(items.length)];
}
export function languageQuestion(roster: string[]) {
  const pool = roster.filter(n => specialRoles.has(n));

  if (pool.length < 6) {
    return;
  }
  const available = pool.filter(n => GS_FACE.has(n));

  if (!available.length) {
    return;
  }
  const portrait = pick(available);

  if (!portrait) {
    return;
  }
  const row = specialRoles.get(portrait)!;
  const valid = [1, 2, 3, 4].filter(i => owners.get(norm(row.names[i]))?.size === 1);

  if (!valid.length) {
    return;
  }
  const correct = randomInt(20) === 0 ? 0 : pick(valid);
  const solution = row.names[correct];

  if (owners.get(norm(solution))?.size !== 1) {
    return;
  }
  const options = [solution];
  const used = new Set([portrait]);
  const langs = [0, 1, 2, 3, 4, 11];

  if (randomInt(10) < 7) {
    langs[correct === 0 ? 1 : 0] = pick([5, 6, 7, 8, 9, 10, 12]);
  }
  for (const lang of langs) {
    if (lang === correct) {
      continue;
    }
    const eligible = pool.filter(n => !used.has(n) && owners.get(norm(specialRoles.get(n)!.names[lang]))?.size === 1);

    if (!eligible.length) {
      return;
    }
    const n = pick(eligible);

    used.add(n);
    options.splice(randomInt(options.length + 1), 0, specialRoles.get(n)!.names[lang]);
  }

  return {
    kind: 'language' as const,
    portrait,
    solution,
    options,
    clue: '哪一个名字属于图中的角色？',
    hint: '',
    detail: portrait + ' · ' + labels[correct] + ' · ' + solution
  };
}
function exactDish(name: unknown, image: unknown, dish: string) {
  return typeof name === 'string' && norm(name) === norm(dish) && typeof image === 'string' && /^https:\/\/[\w.-]+\.mihoyo\.com\//.test(image) ? image : '';
}
export function modernFoodUrl(modules: { components?: { component_id: string; data: string }[] }[], dish: string) {
  for (const mod of modules) {
    for (const item of mod.components ?? []) {
      if (item.component_id !== 'material_base_info') {
        continue;
      }
      try {
        const { name, img } = JSON.parse(item.data);
        const url = exactDish(name, img, dish);

        if (url) {
          return url;
        }
      } catch {
        continue;
      }
    }
  }

  return '';
}
export function foodUrl(html: string, dish: string) {
  for (const match of html.matchAll(/data-data="([^"]+)"/g)) {
    try {
      const blocks = JSON.parse(decodeURIComponent(match[1]));

      for (const { tmplKey, data: food } of blocks) {
        const url = tmplKey === 'food' && exactDish(food.name, food.image, dish);

        if (url) {
          return url;
        }
      }
    } catch {
      continue;
    }
  }

  return '';
}
export async function dishArt(dish: string) {
  const base = data.rows.find(row => row.dish === dish)?.base;

  if (!base) {
    return;
  }
  const entry = (await catalog(21)).find(x => norm(x.name) === norm(base));

  if (!entry) {
    return;
  }
  const url = await cached('quiz-dish-' + entry.id + '-' + encodeURIComponent(dish), 7 * 86400000, async () => {
    const found =
      entry.id >= 500000
        ? modernFoodUrl((await modernPage(entry.id))?.modules ?? [], dish)
        : foodUrl((await request(21, entry.id)).content.contents.map((x: { text: string }) => x.text).join('\n'), dish);

    if (!found) {
      throw Error('未收录特色料理图片');
    }

    return found;
  });

  if (!url) {
    return;
  }
  const item = { icon: url };
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await prepare([item]);
  }

  return item.icon.startsWith('data:image/') ? item.icon : undefined;
}
