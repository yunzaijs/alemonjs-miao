import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryQuery, characterTable } from '../lib/model/miao/library.js';
import { materialUse } from '../lib/model/miao/srTraining.js';
import { guideRequest, characterGuide } from '../lib/model/miao/characterGuide.js';
import { growth } from '../lib/model/miao/growth.js';
const query = term => libraryQuery('/星铁材料反查 ' + term);
test('每个星铁角色的反查与图鉴、技能和全行迹数量一致', async () => {
  const table = characterTable('sr');
  assert.equal(table.length, 94);
  for (const role of table) {
    const { name, uses } = materialUse(role.name);
    assert.equal(uses.length, 10);
    const guide = guideRequest('/星铁' + name + '全行迹材料');
    assert.equal(guide.name, name);
    const all = (await characterGuide(guide)).training.flat();
    const d = growth('sr', name, '');
    for (const item of all) {
      const m = uses.find(u => u.id === item.id);
      assert.equal(m.num, item.num);
      assert.ok(m.skill >= 0 && m.promotion >= 0 && m.extra >= 0);
      assert.equal(m.num, m.promotion + m.skill + m.extra);
      if (!d.promotionOnly) assert.equal(m.promotion + m.skill, d.rows.find(x => x.name === m.name).counts[0]);
    }
  }
});
test('同一份材料分开列出晋阶、技能与解锁，书名号和多个档位可查', () => {
  const a = query('梦现管锥').items.find(x => x.guide === '星神★阿哈');
  const x = a.uses[0];
  assert.deepEqual([x.promotion, x.skill, x.extra, x.num], [15, 58, 22, 95]);
  assert.equal(query('伪觉者的期许').total, 4);
  assert.equal(query('嗤笑丑面').total, 3);
  assert.equal(query('绒绒号典藏版合集').total, query('《绒绒号》典藏版合集').total);
  assert.equal(query('绒绒号').items[0].uses.length, 3);
  assert.equal(query('《》').total, 0);
  assert.equal(query('不存在的材料').total, 0);
  assert.equal(libraryQuery('/原神材料反查 霓裳花').railMaterials, false);
});
test('同一开拓者形态只计一行，信用点缺失保留未知，翻页不重叠', () => {
  const d = query('信用点'),
    all = [];
  for (let page = 1; page <= d.pages; page++) all.push(...libraryQuery(d.base + ' 第' + page + '页').items);
  assert.equal(all.length, 94);
  assert.equal(new Set(all.map(x => x.role.name)).size, 94);
  const find = name => all.find(x => x.guide === name).uses[0];
  assert.equal(find('火花').num, 3308000);
  assert.equal(find('星神★阿哈').num, null);
  assert.equal(find('星神★阿哈').skill, null);
  assert.equal(find('星神★阿哈').extra, 740000);
  assert.equal(all.filter(x => x.role.name.includes('开拓者')).length, 5);
});
test('逐种翻页，反查不漏项且同角色不重复', () => {
  const catalog = new Map();
  for (const role of characterTable('sr')) {
    for (const item of materialUse(role.name).uses) {
      if (!catalog.has(item.name)) catalog.set(item.name, new Set());
      catalog.get(item.name).add(role.name);
    }
  }
  assert.equal(catalog.size, 134);
  for (const [name, expected] of catalog) {
    const first = query(name),
      actual = new Set();
    for (let page = 1; page <= first.pages; page++) {
      for (const item of query(name + ' 第' + page + '页').items) {
        if (!item.uses.some(x => x.name === name)) continue;
        assert.ok(!actual.has(item.role.name), name);
        actual.add(item.role.name);
      }
    }
    assert.deepEqual(actual, expected, name);
  }
});
