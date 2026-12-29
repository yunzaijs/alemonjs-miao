import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const make = (id, name) => ({
  id,
  name,
  level: 80,
  passiveLevel: 10,
  talent: { a: 6, e: 10, q: 10 },
  combat: { atk: 2000, atkBase: 1000, hp: 4500, crit_rate: 0.4, crit_dmg: 1, break_dmg: 2, spd: 145 },
  artifacts: [1, 2, 3, 4, 5, 6].map(pos => ({ pos, setId: pos < 5 ? 119 : 307 }))
});
test('波提欧 · 口袋三档与三种韧性，普通击破不暴击且不计物理增伤', () => {
  const a = make(1315, '波提欧');
  const r = damage('sr', a);
  assert.deepEqual(r.weakness.targets, [2, 10, 16]);
  for (const [i, k] of [0.7, 1.2, 1.7].entries()) {
    assert.deepEqual(
      r.weakness.rows[i].amounts,
      [1, 3, 4.5].map(n => Math.round((3767.55 * 2 * 3 * k * n * 1.3) / 2))
    );
  }
  const changed = damage('sr', { ...a, combat: { ...a.combat, physical_dmg: 1, crit_rate: 1, crit_dmg: 3, atk: 3000 } });
  assert.deepEqual(changed.weakness.rows, r.weakness.rows);
  assert.ok(changed.rows[0].expected > r.rows[0].expected);
  delete a.passiveLevel;
  assert.equal(damage('sr', a).weakness.rows.length, 0);
});
test('波提欧 · 星魂、铁骑、第二次生命分别计入，幽灵装填封顶', () => {
  const a = { ...make(1315, '波提欧'), cons: 6, ghostLoad: true, weapon: { name: '驶向第二次生命', affix: 1 } };
  const r = damage('sr', a, '星魂套装光锥');
  assert.equal(r.weakness.total, 2.5);
  assert.equal(r.weakness.ignore, 0.1);
  assert.equal(r.weakness.rows[2].amounts[2], Math.round((3767.55 * 2 * 3.5 * 1.7 * 1.4 * 4.5 * 1.42) / (2 - 0.16 - 0.1 - 0.2)));
  assert.deepEqual(r.weakBase.rows, damage('sr', a, '星魂套装').weakness.rows);
  assert.equal(r.rows[0].baseline, r.rows[0].expected);
  a.combat.break_dmg = 4;
  const capped = damage('sr', a, '星魂套装');
  assert.ok(Math.abs(capped.crit - 0.7) < 1e-12);
  assert.equal(capped.cd, 2.5);
});
test('阮梅 · 三种写法，终结技与天赋独立取等级，天赋系数 0.9', () => {
  for (const name of ['阮梅', '阮·梅', '阮•梅']) {
    assert.ok(miaoRouteRules.profileDetail.test('/星铁' + name + '伤害'));
    const a = { ...make(1303, name), plumTrace: true };
    const d = damage('sr', a);
    assert.equal(d.weakness.total, 2.2);
    assert.deepEqual(
      d.weakness.rows.map(x => x.amounts[1]),
      [0.5, 1.2 * 0.9].map(v => Math.round((3767.55 * 3.2 * 3 * 1.25 * v) / 2))
    );
    delete a.talent.q;
    assert.equal(damage('sr', a).weakness.rows.length, 1);
  }
});
test('灵砂 · 终结技火击破加直伤，铸炼宫同步影响朱燎与治疗，保留原面板', () => {
  const a = { ...make(1222, '灵砂'), healingTrace: true };
  a.combat.break_dmg = 1.4;
  a.artifacts.slice(4).forEach(p => (p.setId = 316));
  const before = structuredClone(a);
  const d = damage('sr', a, '套装');
  assert.equal(d.atk, 2450);
  assert.equal(d.weakness.rows[0].amounts[0], Math.round((3767.55 * 2 * 2.8 * 1.25) / 1.9));
  assert.equal(d.weakTotals[0], d.weakness.rows[0].amounts[0] + d.rows.find(x => x.slot === 'q').expected);
  assert.ok(d.heals[0].value > damage('sr', a).heals[0].value);
  assert.deepEqual(a, before);
  delete a.combat.break_dmg;
  assert.equal(damage('sr', a).weakness, undefined);
  assert.match(damage('sr', a, '套装'), /需要有效/);
});
test('阮梅 · 结界减防与击破后增攻、击破特攻、天赋倍率分别生效', () => {
  const a = { ...make(1303, '阮梅'), plumTrace: true, cons: 6 };
  const at = cons => damage('sr', { ...a, cons }, '星魂');
  assert.equal(at(1).atk, 2000);
  assert.equal(at(2).atk, 2400);
  assert.equal(at(2).weakness.total, 2.2);
  assert.equal(at(4).weakness.total, 3.2);
  assert.deepEqual(at(6).weakness.rows.map(x => x.amounts[0]),
    [0.5, (1.2 + 2) * 0.9].map(k => Math.round(3767.55 * 4.2 * 1.25 * k / 1.8)));
  assert.equal(damage('sr', a).weakness.total, 2.2);
  delete a.talent.q;
  assert.equal(at(6).weakness.rows[0].amounts[0], Math.round(3767.55 * 4.2 * 3.2 * 0.9 / 2));
  delete a.passiveLevel;
  assert.equal(at(6).weakness.rows.length, 0);
});
test('灵砂 · 星魂和朱燎共用有效击破，附加伤害与额外回复独立计算', () => {
  const a = { ...make(1222, '灵砂'), healingTrace: true, cons: 6 };
  a.combat.break_dmg = 1.1;
  const before = structuredClone(a);
  const at = cons => damage('sr', { ...a, cons }, '星魂');
  assert.equal(at(1).weakness.total, 1.1);
  assert.equal(at(2).atk, 2375);
  assert.equal(at(2).heals.length, 3);
  assert.equal(at(4).heals.at(-1).value, Math.round(2375 * 0.4 * 1.15));
  assert.equal(at(4).rows.length, 5);
  const d = at(6);
  assert.equal(d.rows.at(-1).ratio, 200);
  assert.ok(d.rows.at(-1).soulOnly);
  assert.equal(d.weakness.rows[0].amounts[0], Math.round(3767.55 * 2 * 2.5 * 1.25 * 1.2 / 1.8));
  assert.equal(damage('sr', a).rows.length, 5);
  assert.deepEqual(a, before);
  delete a.talent.q;
  assert.equal(at(6).weakness.total, 1.1);
  assert.equal(at(6).weakness.rows.length, 0);
});
