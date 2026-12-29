import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';

function make(id, ...nihilityTraces) {
  return {
    id,
    level: 80,
    cons: 6,
    nihilityTraces,
    passiveLevel: 10,
    talent: { a: 6, e: 10, q: 10 },
    combat: { atk: 2000, atkBase: 1000, hp: 4000, hpBase: 2000, crit_rate: 0.4, crit_dmg: 1.5, effect_hit: 1.2 }
  };
}
const amounts = d => d.rows.map(r => r.expected);

test('佩拉驱散下一击、通解、冰抗与六魂按各自乘区计算', () => {
  const a = make(1106, '痛击', '追歼', '秘策'),
    before = structuredClone(a);
  assert.deepEqual(
    amounts(damage('sr', a, '星魂')),
    [1, 2.1, 1, 0.4].map(r => Math.round(((2000 * r * 1.4) / 1.6) * 1.12 * 1.6))
  );
  assert.deepEqual(a, before);
  delete a.talent.e;
  assert.equal(damage('sr', a, '星魂').rows[0].expected, 2400);
  delete a.talent.q;
  assert.equal(damage('sr', a).rows[0].expected, 1920);
});

test('黄泉六魂只给普攻战技终结技分类，天赋降抗限定施放期间，雷心随机六击不进入无花行', () => {
  const a = make(1308, '雷心', '奈落');
  const d = damage('sr', a, '星魂');
  const calc = (ratio, q, bonus) => Math.round(2000 * ratio * (1 + bonus) * 0.5 * (q ? 1.4 : 1.2) * 1.08 * 1.6 * (1 + 0.58 * 1.5));
  const rates = [1, 1.6, 0.6, 5.22, 3];
  assert.deepEqual(
    amounts(d),
    rates.map((r, i) => calc(r, i >= 3, 0.9))
  );
  a.weapon = { name: '行于流逝的岸', affix: 1 };
  const cone = damage('sr', a, '星魂光锥');
  assert.deepEqual(
    amounts(cone),
    rates.map((r, i) => calc(r, i >= 3, 1.38))
  );
  assert.deepEqual(
    cone.rows.map(x => x.baseline),
    amounts(d)
  );
  delete a.passiveLevel;
  assert.equal(damage('sr', a, '星魂').rows[3].expected, calc(5.22, false, 0.9));
});

test('海瑟音四种持续伤害分元素，常态与引爆使用未取整值，未解锁行迹时不引爆', () => {
  const a = make(1410, '盛会的泡沫', '珍珠的琴弦');
  a.combat.physical_dmg = 0.5;
  for (const [cons, copies, times] of [
    [0, 1, 5],
    [1, 2, 8],
    [6, 2, 12]
  ]) {
    a.cons = cons;
    const d = damage('sr', a, cons ? '星魂' : '');
    const base = (2000 / 1.75) * 1.2 * (cons >= 4 ? 1.2 : 1) * (cons ? 1.16 : 1);
    const one = base * 0.25 * 1.9,
      bleed = base * 0.25 * 2.4,
      extra = base * (cons === 6 ? 1 : 0.8) * 2.4;
    assert.deepEqual(amounts(d).slice(3), [one, one, one, bleed, extra].map(Math.round));
    assert.ok(d.rows.slice(3).every(x => x.critical === null));
    const sum = (3 * one + bleed) * copies + times * extra;
    assert.deepEqual(
      d.totals.map(x => x.expected),
      [Math.round(sum), Math.round(sum * 1.5)]
    );
  }
  a.nihilityTraces = ['珍珠的琴弦'];
  a.combat.effect_hit = 0.699;
  assert.equal(damage('sr', a).totals.length, 1);
  assert.equal(damage('sr', a).rows[3].bonus, 0);
  a.combat.effect_hit = 0.7;
  assert.equal(damage('sr', a).rows[3].bonus, 0.15);
  delete a.passiveLevel;
  assert.equal(damage('sr', a).totals.length, 0);
});

test('千冶·刃结界按生命计算，二魂追击增益覆盖终结技，六魂提升原倍率', () => {
  const a = make(1507, '万淬心');
  const calc = (ratio, bonus) => Math.round(((4000 * ratio * (1 + bonus)) / 1.7) * 1.5 * 1.2 * (1 + 0.6 * 2.1));
  const expected = [calc(1, 1), calc(0.72, 1), calc(1.68, 1), calc(1.68, 1.75), calc(5.25, 2.5)];
  assert.deepEqual(amounts(damage('sr', a, '星魂')), expected);
  a.combat.atk = 8000;
  assert.deepEqual(amounts(damage('sr', a, '星魂')), expected);
  delete a.talent.q;
  assert.match(damage('sr', a), /结界需要终结技等级/);
});
