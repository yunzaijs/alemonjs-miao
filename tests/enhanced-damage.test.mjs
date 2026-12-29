import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { fetchProfile } from '../lib/model/miao/enka.js';
import { inspectDamage, compareVersion } from '../lib/model/miao/damageIndex.js';
const actor = (id, name) => ({ id, name, level: 80, combat: { atk: 2000, crit_rate: 0.5, crit_dmg: 1 }, talent: { a: 6, e: 10, q: 10 }, passiveLevel: 10 });
test('卡芙卡强化版 · 终结技不依赖折磨，荆棘需要解锁，换词条保留版本', () => {
  const hero = { ...actor(1005, '卡芙卡'), weapon: { name: '猎物的视线', affix: 1 } };
  const allies = [actor(1108, '桑博')];
  const base = damage('sr', hero, '', '桑博', allies);
  assert.equal(base.rows[6].expected, 2900);
  const pro = damage('sr', hero, '强化', '桑博', allies);
  assert.equal(pro.rows.length, 7);
  assert.equal(pro.rows[6].expected, 6600);
  assert.equal(pro.rows[5].expected, 4125);
  const a = { ...hero, thornsTrace: true };
  const d = damage('sr', a, '强化光锥', '桑博', allies);
  assert.equal(d.rows[7].baseline, 4400);
  assert.equal(d.rows[7].expected, Math.round((2900 * 1.24 + 2600) * 0.8));
  assert.equal(d.totals[2].expected, 2100 + d.rows[7].expected);
  assert.equal(inspectDamage(a, d, 8, allies).skill.expected, d.rows[7].expected);
  assert.deepEqual(damage('sr', hero, '', '桑博', allies), base);
});
test('强化倍率取技能描述参数，银狼只计已标明的两种减益', () => {
  const seele = { ...actor(1102, '希儿'), quantumTrace: true };
  const d = damage('sr', seele, '强化再现');
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [100, 360, 720]
  );
  assert.equal(d.resist, -0.25);
  assert.equal(damage('sr', seele, '再现').resist, -0.2);
  const swan = actor(1307, '黑天鹅');
  const s = damage('sr', swan, '强化');
  assert.equal(s.rows[2].ratio, 120);
  assert.equal(s.rows[3].effectiveDefense, 100 / 180);
  assert.equal(damage('sr', swan).rows[3].effectiveDefense, 0.5);
  const wolf = damage('sr', actor(1006, '银狼'), '强化');
  assert.equal(wolf.rows[2].normal, Math.round((2000 * 3.8 * 1.13 * 100) / 155));
  assert.match(damage('sr', actor(1108, '桑博'), '强化'), /未收录/);
});
test('公开面板识别四组强化编号，冲突时不改写，手动切回基础版', async t => {
  const samples = [
    [2005, '卡芙卡Pro'],
    [2102, '希儿'],
    [2307, '黑天鹅Pro'],
    [2006, '银狼'],
    [2102, '黑天鹅']
  ];
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ player: {}, characters: samples.map(([id, name]) => ({ name, id, level: 80, skill_trees: [{ name: '荆棘', level: 1 }] })) })
  );
  const { avatars } = await fetchProfile('100000009', 'sr');
  assert.deepEqual(
    avatars.map(a => a.id),
    [1005, 1102, 1307, 1006, 2102]
  );
  assert.equal(avatars[0].thornsTrace, true);
  assert.equal(avatars[0].name, '卡芙卡');
  const a = { ...actor(1102, '希儿'), enhanced: avatars[1].enhanced };
  assert.equal(damage('sr', a).rows[2].ratio, 720);
  assert.equal(damage('sr', a, '基础版').rows[2].ratio, 425);
});

test('同一面板比较两版，不把缺失的追击引爆错配成终结技', () => {
  const a = { ...actor(1005, '卡芙卡'), thornsTrace: true };
  const pro = damage('sr', a, '强化');
  const cmp = compareVersion(a, pro);
  assert.equal(cmp.rows[6].base, 2900);
  assert.equal(cmp.rows[6].enhanced, 3480);
  assert.equal(cmp.rows[7].base, undefined);
  assert.equal(cmp.rows[7].index, 0);
  assert.equal(cmp.rows[7].enhanced, 2320);
  const team = [actor(1108, '桑博')];
  for (const mode of ['基础版', '强化']) {
    const joined = compareVersion(a, damage('sr', a, mode, '桑博', team), team);
    assert.deepEqual(joined.rows[6], { title: '终结技引爆', index: 7, base: 2900, enhanced: 6600 });
  }
  assert.equal(compareVersion(actor(1108, '桑博'), damage('sr', actor(1108, '桑博'))), undefined);
});
