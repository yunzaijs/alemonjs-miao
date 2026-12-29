import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const make = (id, name) => ({
  id,
  name,
  level: 80,
  cons: 6,
  passiveLevel: 10,
  talent: { a: 6, e: 10, q: 10 },
  combat: { hp: 4000, atk: 2000, atkBase: 1000, def: 3000, defBase: 1000, crit_rate: 0.4, crit_dmg: 1.5 }
});
test('星与穹 · 毁灭两层天赋，斗志仅影响战技及扩散终结技主目标', () => {
  for (const [id, name] of [
    [8001, '穹·毁灭'],
    [8002, '星·毁灭']
  ]) {
    const a = { ...make(id, name), fightingSpirit: true };
    const d = damage('sr', a, '星魂');
    assert.equal(d.atk, 2400);
    assert.equal(d.crit, 0.65);
    assert.deepEqual(
      d.rows.map(r => r.bonus),
      [0, 0.25, 0, 0.25, 0, 0]
    );
    assert.deepEqual(
      d.rows.map(r => r.ratio),
      [100, 125, 450, 270, 162, 125]
    );
    assert.equal(damage('sr', a).crit, 0.4);
    delete a.passiveLevel;
    assert.equal(damage('sr', a).atk, 2000);
    assert.match(damage('sr', { ...a, name: '星·存护' }), /不匹配/);
  }
});
test('存护 · 混合倍率、三人总和、护盾与光锥对照不重复计算防御', () => {
  for (const [id, name] of [
    [8003, '穹·存护'],
    [8004, '星·存护']
  ]) {
    const a = { ...make(id, name), weapon: { name: '琥珀', affix: 1 }, artifacts: [1, 2, 3, 4].map(pos => ({ pos, setId: 103 })) };
    const before = structuredClone(a);
    const d = damage('sr', a, '星魂套装光锥');
    assert.equal(d.def, 3460);
    assert.equal(d.shield.value, Math.round((3460 * 0.08 + 107) * 1.2));
    assert.equal(d.shield.before, Math.round((3300 * 0.08 + 107) * 1.2));
    assert.equal(d.rows[3].expected, Math.round((2000 + 3460 * 1.5) * 0.8));
    assert.equal(d.rows[4].expected, Math.round((2000 * 2.43 + 3460 * 1.5) * 0.8));
    assert.deepEqual(
      d.rows.map(r => r.baseline),
      damage('sr', a, '星魂套装').rows.map(r => r.expected)
    );
    assert.ok(inspectDamage(a, d, 4).attrs.some(x => x.key === 'def'));
    assert.deepEqual(a, before);
    delete a.passiveLevel;
    assert.equal(damage('sr', a).shield, undefined);
    delete a.combat.defBase;
    assert.match(damage('sr', a, '星魂'), /基础防御/);
  }
});
test('巡猎三月七 · 于那终点再见只增幅追击，五档叠影不重复计算战技加成', () => {
  const actor = { ...make(1224, '仙舟三月七'), cons: 2 };
  for (let affix = 1; affix <= 5; affix++) {
    const a = { ...actor, weapon: { name: '于那终点再见', affix } };
    assert.equal(typeof damage('sr', a, '光锥'), 'string');
    const d = damage('sr', a, '星魂光锥');
    assert.equal(d.rows[7].expected, Math.round(960 * (1.2 + affix * 0.04)));
    for (const hit of d.rows.slice(0, 7)) assert.equal(hit.expected, hit.baseline);
  }
});
test('巡猎三月七 · 二魂追击独立于天赋增伤和六魂强化，联动追击光锥与词条', () => {
  const a = make(1224, '仙舟三月七');
  const atk = a.combat.atk;
  const base = damage('sr', a);
  assert.match(damage('sr', { ...a, cons: 1 }, '星魂'), /二魂/);
  assert.equal(base.rows.length, 7);
  for (let cons = 2; cons <= 6; cons++) {
    const actor = { ...a, cons, weapon: { name: '烦恼着，幸福着', affix: 1 } };
    const d = damage('sr', actor, '星魂');
    const hit = d.rows.at(-1);
    assert.equal(d.rows.length, 8);
    assert.equal(hit.expected, Math.round(atk * 0.6 * 0.5 * 1.6));
    assert.equal(hit.critDamage, 1.5);
    assert.equal(d.rows[5].critDamage, cons === 6 ? 2 : 1.5);
    assert.ok(inspectDamage(actor, d, 8).attrs.some(x => x.key === 'atk'));
    assert.equal(typeof damage('sr', actor, '光锥'), 'string');
    for (const name of ['烦恼着，幸福着', '我将，巡征追猎', '向着地平线的终点']) {
      const withCone = damage('sr', { ...actor, weapon: { name, affix: 1 } }, '星魂光锥');
      assert.equal(withCone.rows.length, 8);
      assert.equal(withCone.rows[7].baseline, hit.expected);
      if (name === '烦恼着，幸福着') assert.equal(withCone.rows[7].expected, Math.round(atk * 0.6 * 1.3 * 0.5 * (1 + 0.4 * 1.74)));
    }
  }
  assert.equal(damage('sr', { ...a, passiveLevel: undefined }, '星魂').rows.at(-1).expected, 960);
  assert.deepEqual(damage('sr', a), base);
});
test('巡猎三月七 · 额外攻击逐段判定，六魂仅作用于终结技后强化普攻', () => {
  const a = make(1224, '仙舟三月七');
  const d = damage('sr', a, '星魂');
  for (const [idx, initial, p] of [
    [3, 3, 0.6],
    [5, 5, 0.8]
  ]) {
    const count = initial + p + p ** 2 + p ** 3;
    assert.equal(d.rows[idx].expected, Math.round(2000 * 0.8 * count * 1.8 * 0.5 * (1 + 0.4 * (idx === 5 ? 2 : 1.5))));
  }
  assert.equal(d.rows[4].critDamage, 1.5);
  assert.equal(d.rows[6].critDamage, 2);
  delete a.talent.q;
  assert.equal(damage('sr', a).rows.length, 4);
  delete a.passiveLevel;
  assert.equal(damage('sr', a).rows.length, 1);
  for (const name of ['三月七·巡猎', '仙舟三月七', '开拓者·毁灭', '开拓者·存护', '穹·毁灭', '星·存护']) {
    assert.ok(miaoRouteRules.profileDetail.test('/星铁' + name + '星魂伤害'));
  }
});
