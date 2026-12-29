import test from 'node:test';
import assert from 'node:assert/strict';
import { healing } from '../lib/model/miao/healing.js';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const actor = (id, cons = 6) => ({
  id,
  level: 80,
  cons,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { hp: 5000, atk: 2000, atkBase: 1000, heal_rate: 0.2, crit_rate: 0.3, crit_dmg: 1 }
});
const care = (id, rank = 6, pro = false, cone) => healing(actor(id, rank), pro, cone, rank);
const cone = { slots: 'eq', bonus: 0.12, extra: [], effects: [] };

test('五名丰饶 · 各阶星魂治疗与伤害共用一次计算', () => {
  for (const [id, name] of [
    [1105, '娜塔莎'],
    [1110, '玲可'],
    [1211, '白露'],
    [1203, '罗刹'],
    [1217, '藿藿']
  ]) {
    for (const pro of id === 1217 ? [false, true] : [false]) {
      const version = pro ? '强化' : '';
      const cmd = '/星铁' + name + version + '星魂光锥治疗量 100000330';
      const route = miaoRouteRules.srHealing.exec(cmd)?.groups;
      assert.equal(route?.careSoul, '星魂');
      assert.equal(route?.careCone, '光锥');
      assert.equal(route?.character, name);
      assert.equal(route.version ?? '', version);
      for (let rank = 1; rank <= 6; rank++) {
        const unit = actor(id, rank);
        const report = damage('sr', unit, version + '星魂');
        const independent = care(id, rank, pro);
        assert.deepEqual(report.heals, independent.heals);
        assert.ok(independent.heals.every(x => Number.isFinite(x.value) && x.value > 0));
        assert.equal(independent.soul, rank);
        assert.ok(independent.abundance.lines.length);
      }
    }
  }
});
test('娜塔莎 · 自救与持续治疗只加一次低血天赋，物穰不加持续治疗', () => {
  const x = care(1105, 2, false, cone);
  assert.deepEqual(
    x.heals.slice(-2).map(h => h.value),
    [1955, 782]
  );
  assert.equal(x.heals[1].before, undefined);
  assert.equal(x.heals[3].low, undefined);
  assert.equal(care(1105, 1).heals.length, 4);
  const d = damage('sr', actor(1105), '星魂');
  assert.equal(d.rows[1].normal, 1000);
  assert.equal(d.rows[1].hpRatio, 40);
  assert.equal(d.rows[1].atkRatio, 0);
  assert.equal(damage('sr', actor(1105, 5), '星魂').rows.length, 1);
});
test('玲可 · 低血含持续回复，生命上限不吃治疗加成', () => {
  const x = care(1110, 6, false, cone);
  assert.equal(x.heals[2].low, 386);
  assert.equal(x.heals[3].low, 483);
  assert.equal(x.heals[4].value, 875);
  assert.equal(x.heals[4].low, undefined);
  assert.equal(x.heals[4].before, undefined);
  assert.equal(care(1110, 5).heals[4].value, 575);
});
test('白露 · 二魂按终结技后两回合计算，四魂不误加治疗', () => {
  assert.equal(care(1211, 1).heals[0].value, 1076);
  assert.equal(care(1211, 2).heals[0].value, 1211);
  assert.deepEqual(care(1211, 6).heals, care(1211, 2).heals);
});
test('罗刹 · 一魂取基础攻击，二魂只对低血战技增加治疗，护盾独立', () => {
  const x = care(1203);
  assert.equal(x.attack, 2200);
  assert.equal(x.heals[0].value, 2544);
  assert.equal(x.heals[0].low, 3180);
  assert.equal(x.heals[1].low, undefined);
  assert.match(x.abundance.lines[2].value, /636/);
  assert.equal(damage('sr', actor(1203), '星魂').rows[0].normal, 1320);
  const unit = actor(1203);
  delete unit.combat.atkBase;
  assert.equal(healing(unit, false, undefined, 1).attack, 2000);
});
test('藿藿 · 四魂为上界，强化一魂与光锥加法叠加', () => {
  assert.equal(care(1217, 3).heals[0].low, undefined);
  assert.equal(care(1217, 4).heals[0].low, 3220);
  const x = care(1217, 6, true, cone);
  const h = x.heals[0];
  const raw = h.ratio * 50 + h.fixed;
  assert.equal(h.value, Math.round(raw * 1.52));
  assert.equal(h.low, Math.round(raw * 2.32));
  assert.match(x.abundance.lowLabel, /上限/);
  assert.equal(care(1217, 1, true).bonus, 0.4);
  assert.equal(care(1217, 1, false).bonus, 0.2);
});
