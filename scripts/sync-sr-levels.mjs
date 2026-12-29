// 仅提取本地 xiaoyao-cvs-plugin 的逐级费用数字，核对 Miao 本地晋阶表与材料总量。
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const local = file => new URL('../src/assets/sr/' + file + '.json', import.meta.url);
const load = async file => JSON.parse(await readFile(file, 'utf8'));
const atlas = await load(local('atlas')),
  totals = await load(local('trainingCosts'));
const roles = {},
  levels = [],
  index = new Map();
const signature = items => items.map(x => [Number(x.id), x.num]).sort(([a], [b]) => a - b);
function intern(level) {
  const key = JSON.stringify(level);
  if (!index.has(key)) {
    index.set(key, levels.length);
    levels.push(level);
  }
  return index.get(key);
}
for (const [name, d] of Object.entries(atlas)) {
  if (name === '星神★阿哈') continue; // 参考表尚无此角色的逐级消耗
  const trailblazer = ['星·欢愉', '穹·欢愉'].includes(name);
  const source = trailblazer ? '开拓者 (欢愉)' : name;
  const raw = await load(resolve(process.argv[2], 'resources/sr/character', source, 'data.json'));
  assert.equal(+raw.id, trailblazer ? 8010 : +d.id, name);
  assert.equal(raw.path, d.path, name);
  assert.equal(raw.element, d.element, name);
  assert.deepEqual(raw.materials.filter(a => a.length).map(signature), d.materials.map(signature), name);
  const sum = new Map();
  function add(items) {
    for (const { id, num } of items) {
      assert.ok(Number.isInteger(num) && num > 0 && Number(id) > 0, name);
      if (+id !== 2) sum.set(+id, (sum.get(+id) ?? 0) + num);
    }
  }
  d.materials.forEach(add);
  const anchors = { Point01: [1, 6], Point02: [2, 10], Point03: [3, 10], Point04: [4, 10] };
  if (d.path === '欢愉') anchors.Point22 = [420, 10];
  if (d.path === '记忆') Object.assign(anchors, { Point19: [301, 6], Point20: [302, 6] });
  const result = {};
  for (const node of Object.values(raw.skill_tree)) {
    if (node.levels.length <= 1) continue;
    const [suffix, max] = anchors[node.anchor] ?? [];
    assert.ok(!result[node.anchor] && +node.id === raw.id * 1000 + suffix && node.levels.length === max, name + ' ' + node.anchor);
    result[node.anchor] = node.levels.map(({ promotion, materials }, i) => {
      assert.ok(Number.isInteger(promotion) && promotion >= 0 && promotion <= 6 && (!i || promotion >= node.levels[i - 1].promotion), name);
      assert.equal(materials.length === 0, i === 0, name);
      if (i)
        assert.ok(
          materials.some(x => +x.id === 2),
          name
        );
      add(materials);
      return intern({ promotion, materials: materials.map(({ id, num }) => ({ id: String(id), num })) });
    });
  }
  assert.deepEqual(Object.keys(result).sort(), Object.keys(anchors).sort(), name);
  assert.deepEqual(sum, new Map(totals[name].flat()), name);
  roles[d.id] = result;
}
await writeFile(local('traceLevels'), JSON.stringify({ roles, levels }) + '\n');
console.log(Object.keys(roles).length, 'roles', levels.length, 'distinct level costs');
