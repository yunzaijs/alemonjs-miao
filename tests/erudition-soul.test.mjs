import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { hasConeScenario } from '../lib/model/miao/coneBattle.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const combat = { atk: 2000, atkBase: 1000, hp: 6000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110 };
const actor = (id, cons = 6) => ({ id, level: 80, cons, talent: { a: 6, e: 10, q: 10 }, passiveLevel: 10, combat });
const calc = (id, cons = 6, changes = {}) => damage('sr', { ...actor(id, cons), ...changes }, '星魂');

test('智识 · 六个角色逐层核对星魂与静态模拟', () => {
  for (const [id, name] of [
    [1003, '姬子'],
    [1103, '希露瓦'],
    [1204, '景元'],
    [1314, '翡翠'],
    [1201, '青雀'],
    [1013, '黑塔']
  ]) {
    assert.equal(miaoRouteRules.profileDetail.exec('/星铁' + name + '星魂光锥伤害')?.groups.character, name);
    assert.match(calc(id, 0), /星魂/);
    assert.deepEqual(damage('sr', actor(id, 6)).rows, damage('sr', actor(id, 0)).rows);
    for (let i = 1; i <= 6; i++) {
      const d = calc(id, i);
      assert.equal(d.destruction.title, '智识 · 星魂 ' + i);
      assert.ok(d.rows.length && d.rows.every(x => Number.isFinite(x.expected) && x.expected > 0));
    }
  }
});

test('景元 · 单段从零层开始，十段按每段之后叠层，溅射不带易伤', () => {
  const d = calc(1204);
  assert.deepEqual(
    d.rows.map(x => x.normal),
    [1200, 1200, 2400, 660, 8501, 330]
  );
  const expected = Array.from({ length: 10 }, (_, i) => 660 * (1 + 0.12 * Math.min(i, 3)) * 1.3).reduce((a, b) => a + b, 0);
  assert.equal(d.rows[4].expected, Math.round(expected));
  assert.equal(calc(1204, 5).rows[4].normal, 6600);
  assert.equal(calc(1204, 1).rows[0].normal, 1000);
  assert.equal(calc(1204, 6, { passiveLevel: undefined }).rows.length, 3);
});

test('青雀 · 暗杠与四魂追击分开，追击光锥只影响不求人', () => {
  const a = { ...actor(1201), weapon: { name: '「我」的诞生', affix: 1 } };
  assert.equal(calc(1201, 3).rows.length, 4);
  assert.equal(hasConeScenario(a), false);
  assert.equal(hasConeScenario({ ...a, cons: 3 }, true), false);
  assert.equal(hasConeScenario(a, true), true);
  const d = damage('sr', a, '星魂光锥');
  assert.deepEqual(
    d.rows.slice(0, 4).map(x => x.normal),
    [2200, 1000, 6920, 2883]
  );
  assert.ok(d.rows.slice(0, 4).every(x => x.baseline === x.expected));
  assert.ok(d.rows.slice(4).every(x => x.expected > x.baseline && x.soulOnly));
  assert.equal(calc(1201, 6, { passiveLevel: undefined }).rows.length, 3);
  assert.equal(calc(1201, 6, { combat: { ...combat, atkBase: undefined } }).rows.length, 3);
  assert.equal(calc(1201, 6, { talent: { a: 6, q: 10 } }).rows[2].normal, 3264);
});
test('姬子 · 追加两次原伤害的40%，黑塔 · 附伤不计追击增益', () => {
  const d = calc(1003);
  assert.equal(d.rows[1].normal, 2645);
  assert.equal(d.totals[0].expected, Math.round(2300 * 1.15 * 1.3 * 1.8));
  assert.equal(calc(1003, 5).totals.length, 0);
  const h = calc(1013);
  assert.deepEqual(
    h.rows.slice(-2).map(x => x.normal),
    [495, 450]
  );
  assert.ok(Math.abs(h.rows[0].hitRate - 0.45) < 1e-8);
  assert.match(calc(1013, 6, { combat: { ...combat, atkBase: undefined } }), /基础攻击力/);
});
test('翡翠 · 当品只在可核实天赋等级时开启，收债人附伤无追击增益', () => {
  const d = calc(1314);
  assert.deepEqual(
    d.rows.map(x => x.normal),
    [1149, 3064, 2022, 3370, 319]
  );
  assert.equal(d.rows[0].hitRate, 0.48);
  assert.equal(d.rows[0].critDamage, 2.2);
  assert.equal(calc(1314, 6, { passiveLevel: undefined }).rows[0].hitRate, 0.3);
  assert.equal(calc(1314, 6, { talent: { a: 6, q: 10 } }).rows.length, 4);
});
test('希露瓦 · 触电每回合结算不暴击，天赋附伤和邻位另列', () => {
  const d = calc(1103);
  assert.deepEqual(
    d.rows.map(x => x.normal),
    [1300, 1820, 2340, 1352, 780, 936]
  );
  assert.equal(d.rows[3].expected, 1352);
  assert.equal(d.rows[5].expected, 1217);
  assert.equal(calc(1103, 6, { passiveLevel: undefined }).rows.length, 5);
});
