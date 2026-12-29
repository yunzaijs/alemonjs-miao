import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
const actor = (id, name, cone) => ({
  id,
  name,
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { atk: 2000, atkBase: 1000, crit_rate: 0.5, crit_dmg: 1.2, spd: 140 },
  weapon: { name: cone, affix: 1 }
});
test('七名追击角色 · 光锥对照保留技能条件和技能序号', () => {
  for (const [id, name, cone, ratios] of [
    [1305, '真理医生', '纯粹思维的洗礼', [100, 150, 240, 270]],
    [1220, '飞霄', '论剑', [100, 200, 700, 110]],
    [1221, '云璃', '落日时起舞', [100, 120, 120, 220, 72]],
    [1222, '灵砂', '直到明天的明天', [100, 80, 150, 75, 75]],
    [1223, '貊泽', '春水初生', [100, 150, 270, 160]],
    [1314, '翡翠', '拂晓之前', [90, 240, 120, 200]],
    [1112, '托帕&账账', '于夜色中', [100, 150, 150, 300, 300]]
  ]) {
    const a = actor(id, name, cone),
      d = damage('sr', a, '光锥'),
      base = damage('sr', a);
    assert.deepEqual(
      d.rows?.map(r => r.ratio),
      ratios,
      name + String(d)
    );
    assert.deepEqual(
      d.rows.map(r => r.baseline),
      base.rows.map(r => r.expected),
      name
    );
    assert.equal(inspectDamage(a, d, ratios.length, []).skill.expected, d.rows.at(-1).expected);
  }
});
test('追击无视防御、强化反击暴伤与负债证明按伤害类型分开结算', () => {
  const doc = damage('sr', actor(1305, '真理医生', '纯粹思维的洗礼'), '光锥');
  assert.deepEqual(
    doc.rows.map(r => r.effectiveDefense),
    [0.5, 0.5, 0.5, 100 / 176]
  );
  const y = damage('sr', actor(1221, '云璃', '落日时起舞'), '光锥');
  assert.deepEqual(
    y.rows.map(r => r.expected > r.baseline),
    [false, false, true, true, true]
  );
  assert.equal(y.rows[3].baseline, 4620);
  const t = actor(1112, '托帕&账账', '于夜色中');
  const rows = damage('sr', t, '光锥').rows;
  assert.equal(rows[1].normal, 2250);
  assert.equal(rows[4].critical, 11025);
  assert.equal(rows[4].expected, rows[4].baseline);
  assert.equal(damage('sr', { ...t, talent: { a: 6, e: 10 } }).rows.length, 3);
  assert.equal(damage('sr', { ...t, talent: { a: 6, q: 10 } }).rows.length, 1);
  assert.equal(damage('sr', actor(1220, '飞霄')).rows.at(-1).normal, 1760);
});
