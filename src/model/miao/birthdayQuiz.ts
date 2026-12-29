import { getArtworkLoader } from '@src/model/miao/artwork.js';
import * as mhy from 'alemonjs-mhy';
import { randomInt } from 'node:crypto';
import archive from '@src/assets/character/birthdayPosts.json';
import { greetingPage, type Greeting } from './birthdaySource';
import { cached } from './wiki';

export type Puzzle = { url: string; post: string; date: string; x: number; y: number };
export function latestGreetings(items: Greeting[]) {
  const byName = new Map<string, Greeting>();

  for (const g of items) {
    const prev = byName.get(g.name);

    if (!prev || g.date > prev.date) {
      byName.set(g.name, g);
    }
  }

  return [...byName.values()];
}
export async function greetings() {
  const key = 'birthday-official-gs-v1';
  const previous = await cached<Greeting[]>(key, 0, () => Promise.resolve([]), true);
  const rows = await cached(key, 6 * 3600000, async () => latestGreetings([...(await greetingPage()).rows, ...(previous ?? [])])).catch(() => null);

  return latestGreetings([...(rows ?? []), ...archive]);
}
export async function puzzleArt(puzzle: Puzzle) {
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare !== 'function') {
    return;
  }
  const item = { icon: puzzle.url + '?x-oss-process=image/resize,w_960/quality,q_90/format,webp' };

  await prepare([item]).catch(() => undefined);

  return item.icon.startsWith('data:image/') ? item.icon : undefined;
}
export async function choosePuzzle(names: Set<string>) {
  const available = (await greetings()).filter(x => names.has(x.name));

  for (let tries = 0; tries < 2 && available.length; tries++) {
    const [{ url, post, date, name }] = available.splice(randomInt(available.length), 1);
    // 左右两侧的中段取景，避免画面正中与四角标记。选区随本轮固定。
    const puzzle = { url, post, date, x: randomInt(2) ? randomInt(9, 31) : randomInt(70, 92), y: randomInt(28, 76) };

    if (await puzzleArt(puzzle)) {
      return { name, puzzle };
    }
  }
}
