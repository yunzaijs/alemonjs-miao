import { test } from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const a = {
  id: 10000046,
  level: 90,
  promoted: true,
  combat: { atk: 1500, hp: 30000, atkBase: 700, cpct: 0.5, cdmg: 1, pyroDmg: 0.466, mastery: 200 },
  talent: { a: 9, e: 10, q: 9 }
};
test('玉璋护盾按原神负抗折半，夜兰与火伤相加，保留同条件单人对照', () => {
  for (const mode of ['', '开E', '低血蒸发', '融化']) {
    const solo = damage('gs', a, mode);
    for (const team of ['钟离', '夜兰', '钟离夜兰']) {
      const result = damage('gs', a, mode, team);
      assert.equal(result.resistFactor, team.includes('钟离') ? 1.05 : 0.9);
      assert.equal(result.multiplier, solo.multiplier);
      result.rows.forEach((x, i) => {
        const b = solo.rows[i];
        assert.equal(x.solo, b.expected);
        assert.equal(x.bonus, b.bonus + (team.includes('夜兰') ? 0.2725 : 0));
        const expected = ((solo.atk * x.ratio) / 100) * (1 + x.bonus) * 0.5 * result.resistFactor * solo.multiplier * 1.5;
        assert.equal(x.expected, Math.round(expected));
      });
    }
  }
});
test('队友参数不能重复或混入星铁，UID 可选', () => {
  const route = miaoRouteRules.profileDetail;
  assert.equal(route.exec('/胡桃伤害 钟离').groups.team, '钟离');
  assert.equal(route.exec('/原神胡桃低血蒸发伤害 钟离夜兰 100000001').groups.stance, '低血蒸发');
  assert.ok(!route.test('/胡桃伤害 钟离钟离'));
  assert.match(damage('sr', { ...a, combat: { atk: 1200, crit_rate: 0.5, crit_dmg: 1 } }, '', '夜兰'), /仅支持原神/);
});
