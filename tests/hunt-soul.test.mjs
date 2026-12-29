import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

function calc(id, cons = 6, changes = {}, mode = '星魂') {
  return damage(
    'sr',
    {
      id,
      level: 80,
      cons,
      passiveLevel: 10,
      talent: { a: 6, e: 10, q: 10 },
      combat: { atk: 2000, atkBase: 1000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110 },
      ...changes
    },
    mode
  );
}

test('巡猎 · 所有星魂层数都能单独结算，关闭时不添加专属技能', () => {
  for (const id of [1102, 1002, 1209, 1206, 1220, 1223, 1305, 1112, 1015, 1504]) {
    const base = calc(id, 6, {}, '');
    assert.deepEqual(base.rows, calc(id, 0, {}, '').rows);
    assert.match(calc(id, 0), /星魂/);
    for (let n = 1; n <= 6; n++) {
      const d = calc(id, n);
      assert.ok(d.rows.every(x => x.expected > 0 && Number.isFinite(x.expected)));
      assert.equal(d.destruction.title, '巡猎 · 星魂 ' + n);
    }
  }
});
test('希儿 · 版本、加速与乱蝶分开，附伤不重复并入终结技', () => {
  const c = '/星铁希儿强化星魂再现加速光锥伤害';
  assert.equal(rules.profileDetail.exec(c)?.groups.stance, '星魂再现加速光锥');
  const v = calc(1102, 6, {}, '星魂再现加速');
  assert.ok(v.notes.some(x => x.includes('170.00')));
  assert.ok(calc(1102, 1, {}, '星魂再现加速').notes.some(x => x.includes('142.50')));
  assert.deepEqual(v.rows, calc(1102, 5, {}, '星魂再现加速').rows);
  for (const [mode, factor] of [
    ['星魂', 0.15],
    ['强化星魂', 0.3]
  ]) {
    const d = calc(1102, 6, {}, mode);
    assert.ok(Math.abs(d.totals.at(-1).expected - d.rows.find(x => x.slot === 'q').expected * factor) < 1);
  }
});
test('丹恒、素裳和彦卿 · 减速、击破与冻结各自结算', () => {
  assert.equal(calc(1002).rows[2].ratio, 520);
  assert.equal(calc(1002).rows[0].hitRate, 0.42);
  assert.deepEqual(calc(1206).rows, calc(1206, 1).rows);
  assert.ok(calc(1206).destruction.lines.some(x => x.value.includes('40%')));
  assert.equal(calc(1209, 3).rows.at(-1).normal, 600);
  assert.equal(calc(1209, 4).rows.at(-1).normal, 672);
});
test('飞霄 · 终结技六段从0叠到5，收尾满层，六魂雷狩穿透', () => {
  const one = calc(1220, 1),
    six = calc(1220);
  assert.equal(one.rows[2].ratio, (700 - 160) * 1.25 + 160 * 1.5);
  assert.equal(one.rows[2].normal, 9150);
  assert.equal(six.rows[2].normal, 10980);
  assert.equal(six.rows[3].ratio, 250);
  assert.equal(six.rows[3].normal, 4800);
});
test('貊泽、真理和托帕 · 追加倍率、独立附伤、强化账账', () => {
  assert.equal(calc(1223, 5).rows.at(-1).ratio, 160);
  assert.equal(calc(1223).rows.at(-1).normal, 2220);
  const d = calc(1305, 6, { inductionTrace: true });
  assert.equal(d.rows[0].hitRate, 0.55);
  assert.equal(calc(1305).rows[0].hitRate, 0.3);
  assert.equal(d.rows.at(-1).normal, 800);
  assert.equal(d.rows.at(-2).normal, 4050);
  assert.equal(calc(1305, 6, { passiveLevel: undefined }).rows.length, 3);
  const top = calc(1112);
  assert.equal(top.rows[0].expected, 1300);
  assert.equal(top.rows[1].expected, 3263);
  assert.equal(top.rows.at(-1).normal, 4950);
});
test('Archer与不死途 · 防御、抗性和增伤分别乘算', () => {
  const a = calc(1015);
  assert.equal(a.rows[2].normal, 30000);
  assert.equal(a.rows.at(-1).normal, 19200);
  assert.equal(calc(1015, 5).rows.length, 6);
  assert.equal(calc(1504).rows[0].normal, 5386);
  assert.match(calc(1504, 4, { combat: { atk: 2000, crit_rate: 0.3, crit_dmg: 1 } }), /基础攻击力/);
});
