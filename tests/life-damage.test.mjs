import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage, compareVersion } from '../lib/model/miao/damageIndex.js';
const hero = (id, name, cone) => ({
  id,
  name,
  level: 80,
  weapon: { name: cone, affix: 1 },
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { hp: 5000, hpBase: 2000, atk: 2000, atkBase: 1000, crit_rate: 0.6, crit_dmg: 1, heal_rate: 0.2 }
});
test('刃 · 已损按生命上限的九成封顶，地狱变与光锥独立', () => {
  const a = hero(1205, '刃', '到不了的彼岸');
  const base = damage('sr', a);
  const pro = damage('sr', a, '强化');
  assert.deepEqual(
    base.rows.map(r => r.expected),
    [1600, 6496, 7146, 6496, 11536]
  );
  assert.deepEqual(
    pro.rows.map(r => r.expected),
    [2000, 7280, 7280, 8400, 14448]
  );
  assert.equal(base.rows[4].hpRatio, 190);
  assert.equal(pro.rows[4].hpRatio, 258);
  assert.equal(pro.rows[4].atkRatio, 0);
  assert.equal(damage('sr', a, '强化光锥').rows[4].baseline, 14448);
  assert.equal(damage('sr', { ...a, talent: { a: 6, q: 10 } }).rows.length, 1);
  assert.match(damage('sr', { ...a, combat: { ...a.combat, hp: 0 } }), /生命上限/);
});
test('词条替换按技能选择生命或攻击，混合倍率按原始数值重新计算', () => {
  const a = hero(1205, '刃', '到不了的彼岸');
  const mixed = inspectDamage(a, damage('sr', a), 5);
  assert.deepEqual(
    mixed.attrs.map(x => x.key),
    ['hp', 'atk', 'crit_rate', 'crit_dmg']
  );
  assert.equal(mixed.matrix[0][1].expected, Math.round(((5000 - 86.4) * 1.9 + (2000 + 43.2) * 0.4) * 1.4 * 0.5 * 1.6));
  const hp = inspectDamage(a, damage('sr', a, '强化'), 5);
  assert.deepEqual(
    hp.attrs.map(x => x.key),
    ['hp', 'crit_rate', 'crit_dmg']
  );
  assert.equal(hp.matrix[0][2].expected, Math.round((5000 - 86.4) * 2.58 * 1.4 * 0.5 * (1 + 0.6 * 1.0648)));
  assert.equal(damage('sr', { ...a, combat: { ...a.combat, atk: undefined } }, '强化').rows[4].expected, 14448);
});
test('镜流 · 转魄按天赋等级加攻或叠五层月色，暴击率封顶', () => {
  const a = hero(1212, '镜流', '此身为剑');
  for (const [version, expected] of [
    ['', [1600, 3200, 4800, 9500, 11400]],
    ['强化', [2000, 6000, 7200, 15750, 18900]]
  ]) {
    const d = damage('sr', a, version);
    assert.deepEqual(
      d.rows.map(r => r.expected),
      expected
    );
    assert.deepEqual(
      damage('sr', a, version + '光锥').rows.map(r => r.baseline),
      expected
    );
    assert.equal(d.rows[4].hitRate, 1);
    assert.equal(damage('sr', { ...a, passiveLevel: 0 }, version).rows.length, 3);
  }
  const b = { ...a, combat: { ...a.combat, atkBase: undefined } };
  assert.equal(damage('sr', b).rows.length, 3);
  assert.equal(damage('sr', b, '强化').rows.length, 5);
});
test('藿藿 · 天赋治疗使用固定值，治疗不受暴击和光锥增伤影响', () => {
  const a = hero(1217, '藿藿', '直到明天的明天');
  const base = damage('sr', a);
  assert.deepEqual(
    base.heals.map(h => h.value),
    [1932, 1546, 414]
  );
  assert.deepEqual(
    damage('sr', a, '强化光锥').heals.map(h => h.value),
    [2208, 1766, 414]
  );
  assert.equal(compareVersion(a, base).rows[1].enhanced, 2208);
  assert.equal(damage('sr', { ...a, passiveLevel: 0 }).heals.length, 2);
});
