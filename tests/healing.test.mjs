import test from 'node:test';
import assert from 'node:assert/strict';
import { healing } from '../lib/model/miao/healing.js';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const actor = id => ({
  id,
  level: 80,
  healingTrace: true,
  talent: { a: 6, q: 10, e: 10 },
  passiveLevel: 10,
  combat: { hp: 5000, atk: 2000, atkBase: 1000, heal_rate: 0.2, break_dmg: 1.8 }
});
test('七名丰饶角色治疗与伤害共用倍率，单独查询不依赖双暴', () => {
  for (const [id, values] of [
    [1203, [2400, 720, 280]],
    [1105, [966, 662, 1270]],
    [1301, [3120, 1248]],
    [1222, [1053, 903, 903]],
    [1211, [1076, 1242, 497, 1656]],
    [1110, [1104, 1242, 331, 414, 575]],
    [1217, [1932, 1546, 414]]
  ]) {
    const a = actor(id);
    const h = healing(a);
    assert.deepEqual(
      h.heals.map(x => x.value),
      values,
      String(id)
    );
    Object.assign(a.combat, { crit_rate: 1, crit_dmg: 2 });
    assert.deepEqual(damage('sr', a).heals, h.heals);
  }
});
test('娜塔莎低血加成与生命提升、缺失天赋和版本隔离', () => {
  const a = actor(1105);
  assert.deepEqual(
    healing(a).heals.map(h => h.low),
    [1369, 938, 1799]
  );
  delete a.passiveLevel;
  assert.ok(healing(a).heals.every(h => h.low === undefined));
  assert.equal(healing(a, true), undefined);
  assert.equal(healing({ ...a, name: '玲可' }), undefined);
  assert.equal(healing({ ...a, combat: null }), undefined);
  const lynx = actor(1110);
  lynx.combat.heal_rate = 3;
  assert.equal(healing(lynx).heals.at(-1).value, 575);
  assert.equal(healing(actor(1217), true).heals[0].value, 2208);
});
test('灵砂和加拉赫按击破特攻封顶，缺行迹和缺击破特攻不加成', () => {
  const a = actor(1222);
  a.combat.break_dmg = 3;
  assert.equal(healing(a).attack, 2500);
  assert.equal(healing(a).bonus, 0.4);
  assert.equal(healing({ ...a, healingTrace: false }).attack, 2000);
  delete a.combat.break_dmg;
  assert.equal(healing(a).bonus, 0.2);
  const b = actor(1301);
  delete b.combat.hp;
  delete b.combat.atk;
  assert.equal(healing(b).heals[0].value, 3120);
  b.healingTrace = false;
  assert.equal(healing(b).heals[0].value, 1920);
  assert.equal(healing({ ...actor(1203), healingTrace: false }).heals.length, 2);
});
test('治疗指令限定星铁丰饶名单，支持版本和指定 UID', () => {
  const rule = miaoRouteRules.srHealing;
  assert.equal(rule.exec('/星铁藿藿强化治疗量 100000018').groups.version, '强化');
  for (const cmd of ['/星铁娜塔莎奶量', '#加拉赫治疗', '！星铁灵砂治疗量']) assert.ok(rule.test(cmd), cmd);
  for (const cmd of ['/原神白露治疗量', '/星铁砂金治疗量', '/星铁白露治疗排行榜', '/星铁白露治疗量 1']) assert.ok(!rule.test(cmd), cmd);
});
