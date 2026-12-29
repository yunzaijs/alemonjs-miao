// 构建后核对所有分段预算，并逐级对照本地参考数据。
import { resolve } from 'node:path';
import { growth } from '../lib/model/miao/growth.js';
import { SR_FACE } from '../lib/assets/character/index.js';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const req = createRequire(import.meta.url),
  atlas = req('../src/assets/sr/atlas.json'),
  items = { ...req('../src/assets/sr/items/data.json'), ...req('../src/assets/sr/items/extra.json') };
let steps = 0,
  count = 0,
  roles = 0;
for (const n of SR_FACE) {
  const d = growth('sr', n, '');
  if (!d.promotionOnly) {
    const first = growth('sr', n, '60+ 60'),
      second = growth('sr', n, '60+ 60 到 80 80');
    assert.equal(first.money + second.money, d.money, n);
    for (const x of d.rows)
      assert.equal(
        [first, second].reduce((sum, r) => sum + (r.rows.find(y => y.name === x.name)?.counts[0] ?? 0), 0),
        x.counts[0],
        n + x.name
      );
    count++;
  }
  if (!Object.hasOwn(atlas, n) || n === '星神★阿哈') continue;
  const src = req(resolve(process.argv[2], 'resources/sr/character') + '/' + (n.includes('·欢愉') ? '开拓者 (欢愉)' : n) + '/data.json');
  const nodes = Object.values(src.skill_tree)
    .filter(t => t.levels.length > 1)
    .sort((a, b) => a.anchor.localeCompare(b.anchor));
  roles++;
  for (const [i, t] of nodes.entries())
    for (let j = 1; j < t.levels.length; j++) {
      const row = [80, 80, ...nodes.map(() => 1)];
      row[i + 2] = j;
      const a = row.join(' ');
      row[i + 2]++;
      const result = growth('sr', n, a + ' 到 ' + row.join(' '));
      const raw = t.levels[j].materials;
      assert.equal(result.money, raw.find(x => +x.id === 2).num);
      assert.deepEqual(new Map(result.rows.map(x => [x.name, x.counts[0]])), new Map(raw.filter(x => +x.id !== 2).map(x => [items[x.id].name, x.num])));
      steps++;
    }
}
assert.deepEqual({ count, roles, steps }, { count: 108, roles: 14, steps: 512 });
console.log({ count, roles, steps });
