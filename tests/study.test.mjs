import test from 'node:test';
import assert from 'node:assert/strict';
import { damage, hasSoulScenario } from '../lib/model/miao/damage.js';

function actor(id, ...studyTraces) {
  return {
    id,
    level: 80,
    cons: 6,
    studyTraces,
    passiveLevel: 10,
    talent: { a: 6, e: 10, q: 10 },
    combat: { hp: 4000, atk: 2000, atkBase: 1000, crit_rate: 0.4, crit_dmg: 1.5, break_dmg: 2.4 }
  };
}
test('大黑塔 42 层与额外 21 层分别计算，六魂按敌方人数分列，关闭恢复普通终结技', () => {
  const a = actor(1401, '视界外来信', '饥饿的地景', '冷漠的诚实'),
    before = structuredClone(a);
  const d = damage('sr', a, '星魂');
  assert.deepEqual(
    d.rows.slice(3).map(x => x.ratio),
    [1288, 704, 624, 439, 549, 699]
  );
  assert.equal(d.rows[3].expected, Math.round(2800 * (2.8 + 63 * 0.16) * 1.5 * 0.5 * 1.2 * (1 + 0.4 * 2.3)));
  const plain = damage('sr', a);
  assert.equal(plain.rows[3].ratio, 952);
  assert.equal(plain.rows.at(-1).ratio, 299);
  assert.equal(plain.rows.length, 7);
  assert.deepEqual(a, before);
});

test('那刻夏七弱点与六魂独立乘区，额外战技不重复叠入', () => {
  const d = damage('sr', actor(1405, '必要的留白', '质性的嬗变'), '星魂');
  const single = ((2600 * 0.7 * (1 + 0.3 + 0.5 + 0.2)) / 1.56) * 1.2 * 1.3 * (1 + 0.4 * 2.9);
  assert.equal(d.rows[1].expected, Math.round(single));
  assert.equal(d.rows[2].expected, Math.round(single * 5));
  assert.equal(d.rows[3].expected, Math.round(single * 1.4));
});

test('银枝升格上限和群攻加攻不传入单体六段，六魂无视防御只给终结技', () => {
  const d = damage('sr', actor(1302, '勇气'), '星魂');
  const unit = 1.15 * (1 + 0.7 * 1.98);
  assert.equal(d.rows[1].expected, Math.round(2000 * 1.2 * 0.5 * unit));
  assert.equal(d.rows[2].expected, Math.round(((2400 * 1.6) / 1.7) * unit));
  assert.equal(d.rows[4].expected, Math.round(((2000 * 8.5) / 1.7) * unit));
});

test('远坂凛只给战技二魂乘区，宝石弹射含群攻首击，连携使用本人属性', () => {
  const d = damage('sr', actor(1508, '秉持优雅'), '星魂');
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [100, 180, 540, 990, 3060, 600, 200, 300]
  );
  const unit = 3500 * 0.5 * 1.35 * 1.2 * (1 + 0.4 * 2.9);
  assert.equal(d.rows[3].expected, Math.round(9.9 * unit * 1.3 * 1.3));
  assert.equal(d.rows.at(-1).expected, Math.round(3 * unit));
});

test('姬子启行协议互斥，助战计战技，满源能脉冲独立', () => {
  const a = actor(1510);
  const d = damage('sr', a, '星魂');
  const unit = 2000 * 0.5 * 1.5 * 1.3;
  assert.equal(d.rows[1].expected, Math.round(3.6 * unit * 2.95 * (1 + 0.4 * 2.3)));
  assert.equal(d.rows[5].expected, Math.round(3.6 * unit * 1.95 * (1 + 0.4 * 4.3)));
  assert.deepEqual(
    d.rows.slice(-2).map(x => x.ratio),
    [160, 160]
  );
  delete a.passiveLevel;
  assert.equal(damage('sr', a, '星魂').rows.length, 1);
});

test('乱破三段攻击、虚数击破、铁骑和海鸣的削韧单位独立验证', () => {
  const a = actor(1317, '枯叶', '海鸣');
  a.artifacts = [1, 2, 3, 4].map(pos => ({ pos, setId: 119 }));
  const d = damage('sr', a, '星魂套装');
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [100, 120, 300, 200, 100]
  );
  const base = 3767.55 * 3.7 * 1.02;
  assert.deepEqual(
    d.weakness.rows[1].amounts,
    [1, 3].map(k => Math.round((base * 0.5 * k * 8.1) / 1.75))
  );
  assert.deepEqual(
    d.weakness.rows[2].amounts,
    [1, 1].map(() => Math.round((base * 2 * 0.6) / 1.6))
  );
  delete a.talent.q;
  assert.equal(damage('sr', a).rows.length, 2);
  assert.equal(damage('sr', a).weakness.rows.length, 0);
});

test('晴歌读取独立忆灵技能等级，气氛增益只作用于登台后，记录比例不伪造真伤', () => {
  const a = actor(1512, '重构谐乐', '偏离和弦');
  assert.equal(damage('sr', a).rows.length, 1);
  a.musicianTalent = 6;
  a.musicianSkill = 6;
  const d = damage('sr', a, '星魂');
  assert.equal(d.rows[0].expected, Math.round(4000 * 0.5 * 0.5 * 1.18 * (1 + 0.9 * 1.5)));
  assert.equal(d.rows[1].expected, Math.round(((4000 * 0.7 * 1.5 * 2 * 3) / 1.5) * 1.18 * 1.16 * (1 + 0.9 * 1.5)));
  assert.equal(d.rows[1].trueDamage, undefined);
  assert.equal(d.destruction.lines.find(x => x.label.includes('记录')).value, '18%');
  assert.equal(damage('sr', a).destruction.lines[0].value, '44');
  delete a.musicianTalent;
  assert.equal(damage('sr', a).rows.length, 1);
  for (const id of [1512, 1317, 1401, 1405, 1302, 1508, 1510]) assert.ok(hasSoulScenario(id));
});
