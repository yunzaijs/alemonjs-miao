// 仅从本地 miao-plugin 读取星铁 talent-materials 及对应档位。
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(process.argv[2], 'meta-sr');
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const materials = await json(resolve(root, 'material/data.json'));
const byName = new Map(Object.values(materials).map(m => [m.name, m]));
const existing = await json(new URL('../src/assets/sr/items/data.json', import.meta.url));
const costs = {},
  extra = {};
for (const entry of await readdir(resolve(root, 'character'), { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === 'common') continue;
  const name = entry.name;
  const data = await json(resolve(root, 'character', name, 'data.json'));
  const groups = {};
  for (const [label, value] of Object.entries(data['talent-materials'])) {
    const item = byName.get(label);
    assert.ok(item, name + ' ' + label);
    const amounts = String(value).split('/').map(Number);
    const series = amounts.length === 1 ? [item] : Object.values(item.items).sort((a, b) => a.star - b.star);
    assert.equal(amounts.length, series.length, name + label);
    const key = String(item.id) === '241' ? 'track' : item.type;
    assert.ok(!groups[key], name + key);
    groups[key] = series.map(({ id, name, star }, i) => {
      if (!existing[id]) extra[id] = { id: String(id), name, rarity: star, icon: null };
      assert.equal((existing[id] ?? extra[id]).name, name);
      assert.ok(Number.isInteger(amounts[i]) && amounts[i] > 0);
      return [id, amounts[i]];
    });
  }
  costs[name] = ['boss', 'normal', 'talent', 'weekly', 'track'].map(k => groups[k] ?? []);
  assert.deepEqual(costs[name].map(series=>series.length), [1,3,3,1,1], name);
  assert.equal(costs[name].flat().length, Object.values(groups).flat().length);
}
const save = (file, data) => writeFile(new URL('../src/assets/sr/' + file + '.json', import.meta.url), JSON.stringify(data) + '\n');
await save('trainingCosts', costs);
await save('items/extra', extra);
console.log(Object.keys(costs).length, 'characters,', Object.keys(extra).length, 'extra items');
