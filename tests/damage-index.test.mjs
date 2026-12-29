import { test } from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';
const hutao = {
  id: 10000046,
  name: '胡桃',
  level: 90,
  combat: { hp: 30000, hpBase: 15552, atkBase: 715, atk: 1768, mastery: 138, cpct: 0.72, cdmg: 2.13, pyroDmg: 0.616 },
  weapon: { name: '护摩之杖', affix: 1 },
  talent: { a: 10, e: 10, q: 9 }
};
test('编号和连续 UID 分开，兼容队友、状态及武器分页', () => {
  assert.equal(rules.srWeaponDetail.exec('/星铁希儿武器2')?.groups.index, '2');
  assert.equal(rules.srWeaponDetail.exec('/希儿武器1800000001')?.groups.index, undefined);
  for (const cmd of ['/星铁希儿武器使用率', '/原神胡桃武器2', '/星铁希儿武器对比']) assert.ok(!rules.srWeaponDetail.test(cmd));
  for (const uid of ['100000001', '1800000001']) {
    for (const [rule, cmd] of [
      [rules.profileDetail, '/原神胡桃伤害'],
      [rules.weaponCompare, '/原神胡桃武器']
    ]) {
      assert.equal(rule.exec(cmd + uid).groups.index, undefined);
      assert.equal(rule.exec(cmd + '2 ' + uid).groups.index, '2');
      assert.ok(!rule.test(cmd + '12345678'));
      assert.ok(!rule.test(cmd + '2' + '1800000001'));
    }
    const parts = rules.profileDetail.exec('/胡桃低血蒸发伤害2 钟离夜兰 ' + uid).groups;
    assert.deepEqual([parts.stance, parts.index, parts.team], ['低血蒸发', '2', '钟离夜兰']);
    assert.equal(rules.weaponCompare.exec('/胡桃武器2 第2页 ' + uid).groups.index, '2');
  }
});
test('对每个词条组合按实际状态、队友、等级及技能重新计算', () => {
  const copy = structuredClone(hutao);
  const base = damage('gs', hutao, '低血蒸发', '钟离夜兰', [], 103);
  const r = inspectDamage(hutao, base, 2);
  assert.equal(r.skill.title, '重击伤害');
  assert.deepEqual(
    r.attrs.map(x => x.key),
    ['hp', 'atk', 'cpct', 'cdmg', 'mastery']
  );
  const changes = [15552 * 0.058275, 715 * 0.058275, 0.03885, 0.0777, 23.31];
  for (const [i, from] of r.attrs.entries())
    for (const [j, to] of r.attrs.entries()) {
      const cell = r.matrix[i][j];
      if (i === j) {
        assert.equal(cell, null);
        continue;
      }
      const a = structuredClone(hutao);
      a.combat[from.key] -= changes[i];
      a.combat[to.key] += changes[j];
      a.combat.atk += (a.combat.hp - hutao.combat.hp) * 0.008;
      const expected = damage('gs', a, '低血蒸发', '钟离夜兰', [], 103).rows[1].expected;
      assert.deepEqual(cell, { expected, delta: expected - base.rows[1].expected });
    }
  assert.equal(
    r.best.delta,
    Math.max(
      ...r.matrix
        .flat()
        .filter(Boolean)
        .map(x => x.delta)
    )
  );
  assert.deepEqual(hutao, copy);
  for (const n of [0, base.rows.length + 1]) assert.match(inspectDamage(hutao, base, n), /当前状态可计算/);
});
test('速度跨层与负数保护，不能扣减的项保留空格', () => {
  const actor = {
    id: 1102,
    name: '希儿',
    level: 80,
    combat: { atk: 2500, atkBase: 1000, crit_rate: 0.01, crit_dmg: 1, spd: 138 },
    talent: { a: 6, e: 10, q: 10 },
    weapon: { name: '于夜色中', affix: 1 }
  };
  const base = damage('sr', actor, '光锥');
  const r = inspectDamage(actor, base, 2);
  assert.ok(r.matrix[1].every(x => x === null));
  const changed = damage('sr', { ...actor, combat: { ...actor.combat, atk: 2456.8, spd: 140.6 } }, '光锥');
  assert.equal(r.matrix[0][3].expected, changed.rows[1].expected);
  assert.ok(r.matrix[0][3].delta > 0);
});
