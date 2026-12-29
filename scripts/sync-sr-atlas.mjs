// 离线提取 miao-plugin resources/meta-sr/character 的角色资料，不执行参考插件代码。
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const names = [
  '绯英',
  '真珠',
  '星神★阿哈',
  '银狼LV.999',
  '砂金•戏浪',
  '穹·欢愉',
  '星·欢愉',
  '知更鸟•晴歌',
  'Archer',
  'Saber',
  '不死途',
  '千冶•刃',
  '吉尔伽美什',
  '姬子•启行',
  '远坂凛'
];
const result = {};
const plain = text =>
  text
    .replace(/<[^>]*>/g, '')
    .replaceAll('{NICKNAME}', '开拓者')
    .trim();
const known = value => (value && !/^[?？]+$/.test(value) ? value : undefined);
for (const name of names) {
  const d = JSON.parse(await readFile(resolve(process.argv[2], 'meta-sr/character', name, 'data.json'), 'utf8'));
  assert.equal(d.name, name);
  const skillsData = {};
  for (const t of Object.values(d.talent)) {
    const cols = Object.values(t.tables ?? {});
    const max_level = Math.max(1, ...cols.map(col => col.values.length));
    const simple_desc = plain(t.desc).replace(/([$#])(\d+)\[(?:i|f\d+)\](%?)/g, (_, mark, key, pc) => {
      const values = t.tables[key].values;
      assert.ok(values.length === 1 || values.length === max_level, name + t.name);
      const value = values.at(-1);
      assert.ok(Number.isFinite(value));
      return Number((value * (pc && mark === '$' ? 100 : 1)).toFixed(4)) + pc;
    });
    assert.ok(!/[$#]\d+/.test(simple_desc), name + t.name);
    assert.ok(t.id && !skillsData[t.id], name + t.name);
    skillsData[t.id] = { id: String(t.id), name: t.name, type_text: t.type, max_level, simple_desc };
  }
  for (const t of Object.values(d.treeData).filter(x => x.type === 'skill')) {
    if (Object.values(skillsData).some(s => s.name === t.name)) continue;
    // 两名欢愉开拓者的 treeData 未展开系数，取同目录 calc.js 的快哉快哉说明。
    const desc = [8009101, 8010101].includes(+t.id) && t.name === '快哉快哉' ? plain(t.desc).replace('$3[f1]', '10').replace('$4[f1]', '60') : plain(t.desc);
    assert.ok(!/[$#]\d+/.test(desc), name + t.name);
    skillsData['trace' + t.id] = { id: String(t.id), name: t.name, type_text: '额外能力', max_level: 1, simple_desc: desc };
  }
  const eidolons = Object.entries(d.cons).map(([id, c]) => ({ id: d.id + id, name: c.name, effect: [...new Set(plain(c.desc).split('\n'))].join('\n') }));
  assert.equal(eidolons.length, 6);
  const materials = Object.values(d.attr)
    .filter(a => a.cost && Object.keys(a.cost).length)
    .map(a => Object.entries(a.cost).map(([id, num]) => ({ id, num })));
  assert.equal(materials.length, 6);
  const { id, star: rarity, elem: element, weapon: path, baseAttr, cncv, jpcv, sp, allegiance } = d;
  const paid = Object.values(d.treeData).filter(n => n.cost?.['2'] > 0);
  assert.equal(paid.length, 13, name);
  const unlockCosts = {};
  for (const node of paid)
    for (const [key, num] of Object.entries(node.cost)) {
      assert.ok(Number.isInteger(num) && num > 0);
      unlockCosts[key] = (unlockCosts[key] ?? 0) + num;
    }
  result[name] = {
    unlockCosts,
    id: String(id),
    name,
    rarity,
    element,
    path,
    baseAttr,
    cncv: known(cncv),
    jpcv: known(jpcv),
    sp,
    allegiance: known(allegiance),
    desc: plain(d.desc),
    skillsData,
    eidolons,
    materials
  };
}
await writeFile(new URL('../src/assets/sr/atlas.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log(names.length, 'characters');
