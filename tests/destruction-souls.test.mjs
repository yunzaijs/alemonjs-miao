import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const base = { atk: 2000, atkBase: 1000, hp: 6000, hpBase: 2000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110, break_dmg: 3.6 };
function calc(id, cons = 6, version = '', changes = {}) {
  return damage(
    'sr',
    { id, level: 80, cons, fireModules: { armor: true }, talent: { a: 6, e: 10, q: 10 }, passiveLevel: 10, combat: base, ...changes },
    version + '星魂'
  );
}

test('毁灭 · 八名角色与三份强化表，逐层检查星魂入口和有限输出', () => {
  for (const [id, name] of [
    [1221, '云璃'],
    [1107, '克拉拉'],
    [1205, '刃'],
    [1310, '流萤'],
    [1312, '米沙'],
    [1109, '虎克'],
    [1212, '镜流'],
    [1008, '阿兰']
  ]) {
    for (const version of [1205, 1310, 1212].includes(id) ? ['', '强化'] : ['']) {
      assert.equal(miaoRouteRules.profileDetail.exec('/星铁' + name + version + '星魂伤害')?.groups.stance, '星魂');
      assert.match(calc(id, 0, version), /星魂/);
      for (let rank = 1; rank <= 6; rank++) {
        const d = calc(id, rank, version);
        assert.equal(d.destruction.title, '毁灭 · 星魂 ' + rank);
        assert.ok(d.rows.length > 0 && d.rows.every(x => Number.isFinite(x.expected) && x.expected > 0));
      }
    }
  }
});

test('云璃 · 格挡反击和九段集火，克拉拉 · 终结技额外倍率来自独立等级', () => {
  const d = calc(1221);
  assert.equal(d.rows[2].normal, 1333);
  assert.equal(d.rows[3].normal, 3520);
  assert.equal(d.rows[4].normal, 1152);
  assert.ok(Math.abs(d.rows[3].hitRate - 0.45) < 1e-8);
  assert.equal(d.rows[2].hitRate, 0.3);
  assert.equal(d.totals[0].expected, 26387);
  const c = calc(1107);
  assert.deepEqual(
    c.rows.slice(-3).map(x => x.normal),
    [1840, 3680, 1840]
  );
  assert.equal(
    calc(1107, 6, '', { talent: { a: 6, e: 10 } }).rows.some(x => x.counterLevel || x.soulOnly),
    false
  );
  assert.match(calc(1107, 2, '', { combat: { ...base, atkBase: undefined } }), /基础攻击力/);
});

test('刃 · 一魂仅满累计，强化无间剑树独立加成，四魂按基础生命，六魂追击', () => {
  const d = calc(1205),
    pro = calc(1205, 6, '强化');
  assert.deepEqual(
    d.rows.map(x => x.hpRatio),
    [0, 100, 160, 100, 325]
  );
  assert.deepEqual(
    pro.rows.map(x => x.hpRatio),
    [50, 265, 180, 150, 393]
  );
  assert.equal(d.rows[0].hitRate, 0.3);
  assert.ok(Math.abs(d.rows[1].hitRate - 0.45) < 1e-8);
  assert.equal(pro.rows[0].normal, 1700);
  assert.equal(calc(1205, 3, '强化').rows[0].normal, 1500);
  assert.match(calc(1205, 4, '', { combat: { ...base, hpBase: 0 } }), /基础生命/);
});
test('镜流 · 转魄外不叠月色，转魄附伤区分基础攻击和生命上限', () => {
  const d = calc(1212),
    pro = calc(1212, 6, '强化');
  assert.deepEqual(
    d.rows.slice(-2).map(x => x.normal),
    [1000, 2050]
  );
  assert.deepEqual(
    pro.rows.slice(-2).map(x => x.normal),
    [2400, 3120]
  );
  assert.equal(d.rows[3].normal, 9225);
  assert.equal(pro.rows[3].normal, 10530);
  assert.equal(
    calc(1212, 6, '', { passiveLevel: undefined }).rows.some(x => x.title.includes('转魄')),
    false
  );
});

test('流萤 · 一魂无视防御只给强化战技，六魂增量区分直伤、超击破和普通技能', () => {
  for (const version of ['', '强化']) {
    const prev = calc(1310, 5, version),
      full = calc(1310, 6, version);
    assert.deepEqual(full.rows.slice(0, 2), prev.rows.slice(0, 2));
    assert.equal(full.rows[2].normal, 2400);
    for (const i of [3, 4]) {
      const row = full.rows[i];
      assert.ok(Math.abs(row.effectiveDefense - 1 / 1.85) < 1e-8);
      const scale = version ? 1.5 : 0.5;
      assert.equal(row.superBreak, Math.round(((3767.55 * 4.6 * 1.2 * (i === 3 ? 3 : 1.5) * 2 * scale) / 1.85) * 1.2));
      assert.ok(Math.abs(row.superBreak / prev.rows[i].superBreak - 1.6) < 0.001);
    }
    assert.equal(calc(1310, 6, version, { fireModules: undefined }).rows[3].superBreak, 0);
  }
});

test('米沙按场上敌人数区分总段数，虎克强化不加成灼烧，阿兰邻位与主目标等额', () => {
  const m = calc(1312);
  assert.equal(m.rows[2].ratio, 66);
  assert.deepEqual(
    m.totals.map(x => x.expected),
    [13336, 18186]
  );
  const h = calc(1109);
  assert.deepEqual(
    h.rows.slice(-2).map(x => x.normal),
    [780, 3920]
  );
  assert.equal(calc(1109, 1).rows.at(-1).normal, 3360);
  const a = calc(1008);
  assert.deepEqual(
    a.rows.map(x => x.normal),
    [1000, 2640, 3840]
  );
  assert.equal(a.totals[0].expected, 14976);
});
