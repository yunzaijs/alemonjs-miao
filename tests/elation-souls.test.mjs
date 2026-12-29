import assert from 'node:assert/strict';
import test from 'node:test';
import { damage } from '../lib/model/miao/damage.js';
import { tables } from '../lib/model/miao/damageTables.js';
import { healing } from '../lib/model/miao/healing.js';

const unit = (id, cons = 6) => ({
  id,
  cons,
  level: 80,
  passiveLevel: 10,
  talent: { a: 6, e: 10, q: 10 },
  elationLevel: 10,
  alternateElationLevel: 10,
  combat: { def: 3000, atk: 2000, crit_rate: 0.5, crit_dmg: 1, elation: 0.42 }
});
const run = (id, rank = 6) => damage('sr', unit(id, rank), rank ? '星魂' : '', '', [], 80);
const read = (report, label) => Number(report.elation.find(r => r.label.startsWith(label)).value.replaceAll(',', ''));
const estimate = (id, { hits, pen = 0, cd = 1, rate = 0.5, joy = 0.42, ignore = 0, amp = 0, points = 20, scale = 1 }) => {
  const t = tables[id].joy;
  const ratio = (t.area[9] + (hits ?? t.hits) * (t.bounce[9] ?? 0)) / 100;
  return Math.round(
    ((7535.11 * ratio * scale * (1 + joy) * (1 + rate * cd) * (1 + amp) * (1 + pen) * 100) / (100 + 100 * (1 - ignore))) * (1 + (5 * points) / (240 + points))
  );
};
test('火花 · 六魂弹射封顶，四魂保持二十段', () => {
  assert.equal(read(run(1501, 4), '20 笑点 ·'), estimate(1501, { hits: 20, pen: 0.15, cd: 1.4, joy: 0.78 }));
  assert.equal(read(run(1501), '80 笑点 ·'), estimate(1501, { hits: 40, pen: 0.35, cd: 1.4, joy: 0.78, points: 80 }));
});
test('爻光 · 额外回合独立于普通欢愉技，防御穿透不进普攻', () => {
  const a = run(1502);
  assert.equal(a.rows[0].normal, run(1502, 0).rows[0].normal);
  assert.equal(read(a, '终结技额外回合'), estimate(1502, { ignore: 0.2, joy: 0.58, amp: 0.16, scale: 2 * 1.5 * 1.25, points: 40 }));
});
test('真珠 · 四魂只翻倍队友附伤，一魂救命不改常规治疗', () => {
  assert.deepEqual(
    run(1503, 4)
      .elation.slice(-4)
      .map(x => x.value),
    ['20%', '30%', '40%', '80%']
  );
  assert.deepEqual(healing(unit(1503), false, undefined, 1).heals, healing(unit(1503)).heals);
  assert.match(healing(unit(1503), false, undefined, 1).notes.join(''), /50%/);
});
test('绯英 · 暴伤转化计入二魂，满层与未叠层分列', () => {
  const a = run(1505);
  assert.equal(read(a, '80 笑点 · 1000'), estimate(1505, { pen: 0.2, ignore: 0.15, cd: 1.36, joy: 0.42 + 0.2 * 1.36, scale: 1.35, points: 80 }));
});
test('银狼 · 四魂额外笑点只作用于强化欢愉技', () => {
  assert.equal(read(run(1506, 4), '20 笑点 ·'), estimate(1506, { amp: 0.2, points: 120 }));
  assert.equal(run(1506, 4).rows[2].normal, run(1506, 1).rows[2].normal);
});
test('阿哈 · 万相暴击与无视防御，未填全队记录不计真实伤害', () => {
  assert.equal(read(run(1511), '20 笑点 ·'), estimate(1511, { rate: 0.7, ignore: 0.6, scale: 1.15 }));
  assert.equal(run(1511, 2).rows[0].normal, run(1511).rows[0].normal);
});
test('戏浪 · 二魂解锁五十热意，强化等级缺失时不借用普通等级', () => {
  assert.ok(!run(1513, 1).elation.some(x => x.label.startsWith('50 热意')));
  assert.ok(read(run(1513, 2), '50 热意') > read(run(1513, 2), '30 热意'));
  assert.ok(damage('sr', { ...unit(1513), alternateElationLevel: 0 }, '星魂').elation.some(x => x.label.includes('强化欢愉技等级缺失')));
});
test('欢愉开拓者 · 队友增益不进入本人，星穹伤害一致', () => {
  for (const id of [8009, 8010]) {
    assert.equal(read(run(id, 2), '20 笑点 ·'), read(run(id, 0), '20 笑点 ·'));
    assert.equal(read(run(id), '20 笑点 ·'), estimate(id, { amp: 0.1, cd: 2 }));
  }
});
test('阿哈 · 四魂提高记录倍率，均分不叠加光锥、暴击和易伤', () => {
  const record = { kind: 'aha', value: 100000, targets: 3 };
  const actor = { ...unit(1511), weapon: { name: '当第一声「阿哈」响起', affix: 1 } };
  const calc = (a = actor, mode = '星魂', input = record) => damage('sr', a, mode, '', [], 80, input);
  assert.equal(read(calc({ ...actor, cons: 3 }), '真实伤害 · 合计'), 20000);
  for (const mode of ['星魂', '星魂光锥']) {
    const d = calc({ ...actor, cons: 4 }, mode);
    assert.equal(read(d, '真实伤害 · 合计'), 25000);
    assert.equal(read(d, '3 个目标'), 8333.33);
    assert.equal(read(calc(actor, mode, { ...record, targets: 5 }), '5 个目标'), 5000);
    assert.equal(read(calc(actor, mode, { ...record, value: 0 }), '真实伤害 · 合计'), 0);
    assert.deepEqual(d.rows, damage('sr', { ...actor, cons: 4 }, mode).rows);
  }
  assert.match(calc({ ...actor, elationLevel: undefined }), /欢愉技等级/);
  assert.match(calc(unit(1406)), /仅用于星神/);
  assert.match(calc(actor, '星魂', { ...record, targets: 6 }), /1 至 5/);
  assert.match(calc(actor, '星魂', { value: 1, targets: 3 }), /赛飞儿/);
});
