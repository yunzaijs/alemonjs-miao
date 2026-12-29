import assert from 'node:assert/strict';
import test from 'node:test';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const actor = {
  id: 1224,
  name: '仙舟三月七',
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  cons: 6,
  passiveLevel: 10,
  combat: { atk: 2000, atkBase: 1000, crit_rate: 0.4, crit_dmg: 1.5, imaginary_dmg: 0.45, lightning_dmg: 0.2 }
};
const calc = (master, mode = '星魂', a = actor) => damage('sr', a, mode, '', [], 80, undefined, undefined, undefined, master);

test('一魂仅在指定师父后生效，速度来自自身基础值而非面板总值，切换不增减追击', () => {
  const a = { ...actor, cons: 1, weapon: { name: '于夜色中', affix: 1 }, combat: { ...actor.combat, spd: 118.5, spdBase: 100 } };
  const base = calc('景元', '光锥', a);
  const withSoul = calc('景元', '星魂光锥', a);
  assert.equal(withSoul.rows.length, base.rows.length);
  assert.match(withSoul.notes.join(''), /速度 128.50，生效 2 层/);
  assert.match(base.notes.join(''), /速度 118.50，生效 1 层/);
  assert.equal(withSoul.rows[7].expected, base.rows[7].expected);
  assert.ok(withSoul.rows[0].expected > base.rows[0].expected);
  assert.match(calc(undefined, '星魂光锥', a), /二魂/);
  assert.match(calc('景元', '星魂光锥', { ...a, combat: actor.combat }), /基础速度/);
  assert.equal(a.combat.spd, 118.5);
});
test('五种附伤命途、七属性和师父参数，附伤仅读取自身属性', () => {
  const plain = calc(undefined);
  for (const [name, element] of [
    ['火花', '火'],
    ['希儿', '量子'],
    ['克拉拉', '物理'],
    ['黑塔', '冰'],
    ['丹恒·饮月', '虚数'],
    ['风堇', '风'],
    ['景元', '雷']
  ]) {
    const result = calc(name);
    assert.equal(miaoRouteRules.profileDetail.exec('/星铁仙舟三月七星魂伤害9 师父' + name + ' 100000215')?.groups.master, name);
    assert.deepEqual(result.rows.slice(0, 8), plain.rows);
    const hits = result.rows.slice(8);
    assert.equal(hits.length, 6);
    assert.ok(hits.every(x => x.masterHit && x.title.startsWith(element + '附伤')));
    const bonus = element === '虚数' ? 0.45 : element === '雷' ? 0.2 : 0;
    assert.deepEqual(
      hits.map(x => x.expected),
      [0, 1, 4.176, 6, 6.952, 8].map(n => Math.round(2000 * 0.2 * (n || 1) * (1 + bonus + (n ? 0.8 : 0)) * 0.5 * 1.6))
    );
    assert.equal(hits.at(-1).critDamage, 1.5);
    assert.ok(
      inspectDamage(actor, result, 9)
        .matrix.flat()
        .some(x => x && x.delta > 0)
    );
  }
});
test('四种削韧命途不抬高直伤，不混入师父本人的技能或装备', () => {
  for (const name of ['银狼', '砂金', '白露', '布洛妮娅']) {
    const result = calc(name);
    assert.deepEqual(result.rows, calc(undefined).rows);
    assert.match(result.notes.join(''), /削韧值提高 100%/);
  }
});
test('战技全部等级与缺失技能，禁用非法师父和其他角色', () => {
  for (const [i, rate] of [10, 11, 12, 13, 14, 15, 16.25, 17.5, 18.75, 20, 21, 22, 23, 24, 25].entries()) {
    const report = calc('希儿', '', { ...actor, talent: { a: 6, e: i + 1 } });
    assert.equal(report.rows.filter(x => x.masterHit).length, 4);
    assert.equal(report.rows.find(x => x.masterHit).ratio, rate);
  }
  assert.match(calc('景元', '', { ...actor, talent: { a: 6 } }), /战技等级/);
  assert.match(calc('景元', '', { ...actor, talent: { e: 10 } }), /普攻等级/);
  assert.match(calc('景元', '', { ...actor, id: 1001 }), /巡猎三月七/);
  for (const name of ['三月七', '三月七·巡猎', '仙舟三月七', '未知']) assert.equal(typeof calc(name), 'string');
  assert.equal(calc('景元', '星魂', { ...actor, talent: { e: 10 } }).rows.filter(x => x.masterHit).length, 1);
});
test('追击与战技专属光锥不重复增幅附伤，关闭星魂保留师父', () => {
  const a = { ...actor, weapon: { name: '于那终点再见', affix: 5 } };
  const r = calc('景元', '星魂光锥', a);
  assert.ok(r.rows[7].expected > r.rows[7].baseline);
  for (const hit of r.rows.filter(x => x.masterHit)) assert.equal(hit.expected, hit.baseline);
  assert.deepEqual(
    r.rows.slice(8).map(x => x.expected),
    calc('景元', '')
      .rows.slice(7)
      .map(x => x.expected)
  );
});
