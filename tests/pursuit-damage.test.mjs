import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
import { damage } from '../lib/model/miao/damage.js';

function hero(id, name) {
  return {
    id,
    name,
    level: 80,
    talent: { a: 6, e: 10, q: 10 },
    passiveLevel: 10,
    combat: { atk: 2000, atkBase: 1000, hp: 5000, hpBase: 1100, crit_rate: 0.5, crit_dmg: 1 }
  };
}
const normals = a => damage('sr', a).rows.map(x => x.normal);
test('回路连接按战技增伤叠层，独立于追击，天赋缺失只跳过追击', () => {
  const a = hero(1015, 'Archer');
  assert.deepEqual(normals(a), [1000, 3600, 10000, 7200, 10800, 2000]);
  a.combat.quantum_dmg = 0.5;
  assert.deepEqual(normals({ ...a, passiveLevel: 0 }), [1500, 5400, 15000, 9000, 12600]);
});
test('老主顾按一次追击，终结技主目标含两段直伤，相邻只含扩散段', () => {
  const a = hero(1406, '赛飞儿');
  assert.deepEqual(normals(a), [1000, 2000, 1600, 1000, 400, 1500]);
  assert.match(damage('sr', a).notes.join(''), /未计记录真伤/);
});
test('败谢减防按终结技，五段集火按未舍入倍率计算', () => {
  const a = hero(1321, '大丽花');
  assert.deepEqual(normals(a), [1099, 1758, 3297, 330, 1648]);
  delete a.talent.q;
  assert.deepEqual(normals(a), [1000, 1600, 300, 1500]);
});
test('饲饵减防依赖战技，婪酣强化追击同时要求天赋与终结技', () => {
  const a = hero(1504, '不死途');
  assert.deepEqual(normals(a), [1250, 2500, 5000, 1250, 2500, 5000]);
  assert.deepEqual(normals({ ...a, passiveLevel: 0 }), [1250, 2500, 5000, 1250]);
  assert.deepEqual(normals({ ...a, talent: { a: 6, q: 10 } }), [1000, 4000, 2000, 4000]);
  delete a.talent.q;
  assert.deepEqual(normals(a), [1250, 2500, 1250, 2500]);
});
test('缇宝按生命上限，神启与结界独立生效，攻击力不参与计算', () => {
  const a = hero(1403, '缇宝');
  delete a.combat.atk;
  assert.deepEqual(normals(a), [1209, 1209, 605, 725]);
  delete a.talent.e;
  assert.equal(normals(a).at(-1), 585);
  delete a.talent.q;
  assert.deepEqual(normals(a), [750, 375, 450]);
});

const dancer = (cons = 0, name = '勿忘她的火焰') => {
  const a = hero(1321, '大丽花');
  return { ...a, cons, combat: { ...a.combat, break_dmg: 1.5 }, weapon: { name, affix: 1 } };
};
test('大丽花 · 战技、追击分段，独立于攻击、暴击和火伤，真实零与缺值分开', () => {
  const a = dancer();
  const base = (3767.55 * 2.5) / 1.82;
  const parts = x => damage('sr', x).rows.map(r => r.superBreak);
  const expected = [undefined, Math.round(base * 9), undefined, Math.round(base * 2.25 * 2), Math.round(base * 11.25 * 2)];
  assert.deepEqual(parts(a), expected);
  Object.assign(a.combat, { atk: 4200, crit_rate: 1, crit_dmg: 3, fire_dmg: 1 });
  assert.deepEqual(parts(a), expected);
  a.combat.break_dmg = 0;
  assert.equal(parts(a)[1], Math.round((3767.55 * 9) / 1.82));
  for (const value of [undefined, -1, NaN]) {
    a.combat.break_dmg = value;
    assert.ok(parts(a).every(x => x === undefined));
    assert.match(damage('sr', a).notes.join(''), /仅列直伤/);
  }
});
test('大丽花 · 星魂单独开启，四魂切十段，六魂击破特攻与易伤分别验算', () => {
  assert.match(damage('sr', dancer(), '星魂'), /已解锁/);
  for (const cons of [1, 2, 3, 4, 5, 6]) {
    const a = dancer(cons);
    assert.deepEqual(normals(a), normals(dancer()));
    const d = damage('sr', a, '星魂');
    const base = ((3767.55 * (cons === 6 ? 4 : 2.5)) / 1.82) * (cons >= 2 ? 1.2 : 1) * (cons >= 4 ? 1.12 : 1);
    assert.equal(d.rows[1].superBreak, Math.round(base * 9));
    assert.equal(d.rows[3].superBreak, Math.round(base * 2.25 * 2.4));
    assert.equal(d.rows[4].superBreak, Math.round(base * (cons >= 4 ? 22.5 : 11.25) * 2.4));
    assert.equal(d.rows[4].ratio, cons >= 4 ? 300 : 150);
    assert.equal(d.rows[4].critDamage, 1);
    assert.equal(d.rows[4].title.endsWith('十段集火'), cons >= 4);
  }
});
test('大丽花 · 击破增伤和击破易伤各走独立乘区，光锥保留同星魂基准', () => {
  for (const name of ['勿忘她的火焰', '长路终有归途', '决心如汗珠般闪耀']) {
    const a = dancer(6, name);
    const d = damage('sr', a, '星魂光锥');
    const base = damage('sr', a, '星魂');
    assert.deepEqual(
      d.rows.map(r => r.baseline),
      base.rows.map(r => r.expected)
    );
    const total = 3767.55 * 4 * 22.5 * 2.4 * 1.2;
    const value = name === '勿忘她的火焰' ? (total * 1.12 * 1.32) / 1.82 : name === '长路终有归途' ? (total * 1.48) / 1.82 : (total * 1.12) / 1.7;
    assert.equal(d.rows[4].superBreak, Math.round(value), name);
    assert.ok(inspectDamage(a, d, 5).attrs.some(x => x.key === 'break_dmg'));
  }
});

test('赛飞儿 · 记录分摊守恒，单目标省略相邻终结技，光锥和双暴不放大记录值', () => {
  const a = { ...hero(1406, '赛飞儿'), weapon: { name: '雨一直下', affix: 1 } };
  for (const targets of [1, 2, 3])
    for (const value of [0, 101, 100000]) {
      const cmd = { value, targets };
      const calc = mode => damage('sr', a, mode, '', [], 80, cmd);
      const q = calc('').rows.filter(r => r.slot === 'q');
      const buff = calc('光锥').rows.filter(r => r.slot === 'q');
      assert.equal(q.length, Math.min(2, targets));
      assert.equal(q[0].trueDamage + (q[1]?.trueDamage ?? 0) * (targets - 1), value);
      assert.equal(q[0].trueDamage, value * (0.25 + 0.75 / targets));
      assert.equal(q[0].normal, Math.round(1600 + q[0].trueDamage));
      assert.equal(q[0].critical, Math.round(3200 + q[0].trueDamage));
      assert.deepEqual(
        buff.map(r => r.baseline),
        q.map(r => r.expected)
      );
      assert.deepEqual(
        buff.map(r => r.trueDamage),
        q.map(r => r.trueDamage)
      );
      assert.ok(
        calc('')
          .rows.filter(r => r.slot !== 'q')
          .every(r => r.trueDamage === undefined)
      );
    }
  const report = damage('sr', a, '光锥', '', [], 80, { value: 100000, targets: 3 });
  const matrix = inspectDamage(a, report, 3).matrix;
  assert.ok(
    matrix
      .flat()
      .filter(Boolean)
      .every(r => r.expected >= 50000)
  );
});
test('记录值模式校验角色、等级和范围，UID 与记录值互不混用', async () => {
  const { miaoRouteRules: rules } = await import('../lib/constants/mihoyo.js');
  const g = rules.profileDetail.exec('/星铁赛飞儿光锥伤害3 记录值100000 目标3 100000161').groups;
  assert.deepEqual([g.cipherValue, g.cipherTargets, g.index], ['100000', '3', '3']);
  assert.equal(rules.profileDetail.test('/星铁赛飞儿伤害 记录值1 目标4'), false);
  const a = hero(1406, '赛飞儿');
  const run = (value, targets) => damage('sr', a, '', '', [], 80, { value, targets });
  for (const pair of [
    [1, 0],
    [1, 4],
    [-1, 2],
    [0.5, 3],
    [100000000, 1]
  ])
    assert.match(run(...pair), /非负整数/);
  delete a.talent.q;
  assert.match(run(10, 2), /缺少/);
  a.id = 1321;
  assert.match(run(10, 2), /赛飞儿/);
});
