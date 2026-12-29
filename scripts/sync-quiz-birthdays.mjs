// node --import tsx scripts/sync-quiz-birthdays.mjs
import { greetingPage } from '../src/model/miao/birthdaySource.ts';
import { writeFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
const seen = new Set();
const rows = new Map();
const cutoff = Date.now() - 380 * 86400000;
let offset = '';
for (let i = 0; i < 65 && !seen.has(offset); i++) {
  seen.add(offset);
  const page = await greetingPage(offset);
  for (const g of page.rows) if (!rows.has(g.name)) rows.set(g.name, g);
  console.log(i + 1, rows.size, new Date(page.oldest).toISOString().slice(0, 10));
  if (!page.next || page.oldest < cutoff) break;
  offset = page.next;
  await setTimeout(750);
}
if (rows.size < 90) throw Error('贺图索引不完整，保留原文件');
writeFileSync(new URL('../src/assets/character/birthdayPosts.json', import.meta.url), JSON.stringify([...rows.values()]) + '\n');
