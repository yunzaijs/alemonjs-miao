import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

function profile(id) {
  return {
    id,
    level: 80,
    guardTrace: true,
    cons: 6,
    talent: { a: 6, e: 10, q: 10 },
    passiveLevel: 10,
    combat: { def: 2400, atk: 3000, hp: 8000, crit_rate: 0.4, crit_dmg: 1, atkBase: 1000, hpBase: 2000, defBase: 1000 }
  };
}
const values = lines => lines.map(x => x.value);
const expected = d => d.rows.map(x => x.expected);

test('腾荒分开计算自身伤害、同袍基础值和护盾上限', () => {
  const a = profile(1414),
    before = structuredClone(a);
  const d = damage('sr', a, '星魂');
  assert.deepEqual(expected(d), [2520, 7560, 2016]);
  assert.deepEqual(values(d.dragon.lines), ['1,000', '1,000', '500', '1,000', '250', '3,000']);
  assert.deepEqual(values(d.dragon.attacks), ['4,800', '1,200', '9,900']);
  const withAlly = n => damage('sr', a, '星魂', '', [], 90, undefined, n);
  assert.deepEqual(expected(withAlly(4000)), expected(d));
  assert.deepEqual(values(withAlly(4000).dragon.attacks), ['6,400', '1,600', '13,200']);
  for (const n of [0, 100000, 1.5]) assert.match(withAlly(n), /同袍攻击/);
  assert.deepEqual(a, before);
  a.artifacts = [1, 2, 3, 4].map(pos => ({ pos, setId: 103 }));
  assert.deepEqual(values(damage('sr', a, '星魂套装').dragon.lines), ['1,200', '1,200', '600', '1,200', '300', '3,600']);
});

test('穷观阵只换算一次，六魂分列，未解锁行迹不提供队友回复', () => {
  const a = profile(1208),
    d = damage('sr', a, '星魂');
  assert.equal(d.hp, 8480);
  assert.deepEqual(
    expected(d),
    [0.5, 1, 3.4].map(k => Math.round(8480 * k * 0.5 * (1 + 0.52 * 1.3)))
  );
  assert.deepEqual(values(d.matrix.lines), ['+480', '+12%', '+30%', '18%', '90%', '+3,816', '+557']);
  delete a.guardTrace;
  assert.equal(damage('sr', a, '星魂').matrix.lines.length, 6);
  delete a.talent.e;
  const missing = damage('sr', a, '星魂');
  assert.equal(missing.hp, 8000);
  assert.equal(missing.rows.length, 2);
  assert.match(damage('sr', a, '星魂', '', [], 90, undefined, 4000), /同袍攻击/);
});

test('防护直达路由限制角色、模式和同袍攻击范围', () => {
  assert.ok(rules.srMatrix.test('/星铁符玄星魂光锥减伤'));
  assert.ok(!rules.srMatrix.test('/星铁符玄套装减伤'));
  assert.ok(!rules.srDragon.test('/星铁丹恒护盾'));
  for (const n of [0, 100000]) assert.ok(!rules.srDragon.test('/星铁丹恒·腾荒护盾 同袍攻击' + n));
  assert.equal(rules.srDragon.exec('/星铁丹恒•腾荒星魂套装光锥护盾 同袍攻击4000 100000230').groups.comrade, '4000');
});

test('光锥终结技增量不传递给龙灵，缺少技能等级不补默认倍率', () => {
  const a = profile(1414);
  a.weapon = { name: '这就是我啦！', affix: 1 };
  const d = damage('sr', a, '星魂光锥');
  assert.deepEqual(expected(d), [2520, 8770, 2016]);
  delete a.passiveLevel;
  assert.deepEqual(values(damage('sr', a, '星魂光锥').dragon.lines), ['1,000', '1,000', '3,000']);
  delete a.talent.q;
  const partial = damage('sr', a, '星魂');
  assert.deepEqual(values(partial.dragon.lines), ['1,000', '3,000']);
  assert.deepEqual(partial.dragon.attacks, []);
  delete a.talent.e;
  assert.deepEqual(damage('sr', a, '星魂').dragon.lines, []);
});
