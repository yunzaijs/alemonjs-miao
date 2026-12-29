import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage, compareVersion } from '../lib/model/miao/damageIndex.js';
const hero = (id, name, cone) => ({
  id,
  name,
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  weapon: { name: cone, affix: 1 },
  combat: { atk: 2000, atkBase: 1000, crit_rate: 0.5, crit_dmg: 1, break_dmg: 2 }
});
const sam = { ...hero(1310, '流萤', '记一位星神的陨落'), fireModules: { armor: true } };
test('流萤 · 两版转化临界点、等级基础值、直伤上限与超击破独立', () => {
  for (const [mode, thresholds] of [
    [
      '',
      [
        [1.999, 0],
        [2, 0.35],
        [3.599, 0.35],
        [3.6, 0.5]
      ]
    ],
    [
      '强化',
      [
        [1.499, 0],
        [1.5, 1],
        [2.999, 1],
        [3, 1.5],
        [4, 1.5]
      ]
    ]
  ]) {
    for (const [be, scale] of thresholds) {
      const d = damage('sr', { ...sam, combat: { ...sam.combat, break_dmg: be } }, mode);
      assert.equal(d.burn.scale, scale);
      const sb = 3767.55 * (1 + be) * 1.2 * 4.5 * scale * 0.5;
      const direct = 1000 * (2 + 0.2 * Math.min(3.6, be));
      assert.ok(Math.abs(d.rows[3].expected - (direct * 1.5 + sb)) <= 0.501);
      assert.ok(Math.abs(d.rows[3].critical - (direct * 2 + sb)) <= 0.501);
      assert.ok(Math.abs(d.rows[4].expected - (direct * 1.5 + sb) / 2) <= 0.501);
      assert.equal(d.rows[3].superBreak, Math.round(sb));
    }
  }
  const low = damage('sr', { ...sam, level: 70 });
  assert.equal(low.rows[3].superBreak, Math.round((2659.64 * 3 * 1.2 * 4.5 * 0.35 * 90) / 190));
  assert.equal(damage('sr', { ...sam, fireModules: undefined }).rows[3].superBreak, 0);
});
test('流萤 · 光锥叠攻与过载核心联动，词条替换可跨档，保留原始基准', () => {
  const a = { ...sam, combat: { ...sam.combat, break_dmg: 2.38 }, fireModules: { core: true, armor: true, shift: true } };
  const d = damage('sr', a, '强化光锥');
  assert.equal(d.burn.before, 2.79);
  assert.equal(d.burn.total, 3.046);
  assert.equal(d.burn.previous, 1);
  assert.equal(d.burn.scale, 1.5);
  assert.deepEqual(
    d.rows.map(r => r.baseline),
    damage('sr', a, '强化').rows.map(r => r.expected)
  );
  const x = inspectDamage(a, d, 4);
  assert.deepEqual(
    x.attrs.map(r => r.key),
    ['atk', 'crit_rate', 'crit_dmg', 'break_dmg']
  );
  assert.ok(x.matrix[3][1].expected < d.rows[3].expected * 0.8);
  assert.equal(damage('sr', a).burn.shift, 0);
  assert.match(damage('sr', { ...a, talent: { e: 10 } }), /终结技等级/);
});
test('瓦尔特 · 单段与集火分别计算，失重按 40% 减防，天赋单列', () => {
  const a = hero(1004, '瓦尔特', '雨一直下');
  assert.deepEqual(
    damage('sr', a).rows.map(x => x.expected),
    [1500, 1080, 3240, 2250, 900]
  );
  const d = damage('sr', a, '强化');
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [100, 72, 360, 150, 100]
  );
  assert.equal(d.rows[2].expected, 6750);
  assert.equal(d.rows[4].additional, true);
});
test('花火 · 暴伤增益、回合数、战技点和增伤易伤分列', () => {
  const a = hero(1306, '花火', '齐颂');
  const d = damage('sr', a),
    s = compareVersion(a, d).otherSupport;
  assert.equal(d.support.crit, 0.69);
  assert.equal(d.support.ult, 0.48);
  assert.equal(s.ult, 0.32);
  assert.deepEqual([d.support.label, s.label, d.support.points, s.points, d.support.turns, s.turns], ['全队增伤', '目标易伤', 4, 6, 1, 2]);
  assert.equal(d.rows[0].expected, 1500);
  assert.equal(damage('sr', { ...a, passiveLevel: 0 }, '强化').support.ult, undefined);
});

test('溃败只作用于超击破，保留原始直伤和自限装甲门槛',()=>{
 const a={...sam,weapon:{name:'梦应归于何处',affix:1}};
 const d=damage('sr',a,'光锥');
 const base=damage('sr',a);
 assert.equal(d.burn.total,base.burn.total);
 assert.equal(d.rows[3].superBreak,Math.round(3767.55*3*1.44*4.5*0.35*0.5));
 assert.deepEqual(d.rows.map(x=>x.baseline),base.rows.map(x=>x.expected));
 assert.equal(d.rows[0].expected,base.rows[0].expected);
 assert.match(damage('sr',{...a,fireModules:{}},'光锥'),/适配/);
});
test('云璃能量消耗按单次120点，血火严格超过500才追加，回复按当前攻击',()=>{
 const a=hero(1221,'云璃','所见即我');
 const report=(name,hp=5000,affix=1)=>damage('sr',{...a,combat:{...a.combat,hp},weapon:{name,affix}},'光锥');
 const ult=d=>d.rows.find(x=>x.slot==='q');
 assert.equal(ult(report('所见即我')).bonus,0.24);
 assert.equal(ult(report('血火啊，燃烧前路',6250,5)).bonus,0.5);
 assert.equal(ult(report('血火啊，燃烧前路',6251,5)).bonus,1);
 assert.equal(report('没有回报的加冕').atk,2400);
 assert.equal(report('无处可逃').coneEffects[0].value,'240');
});
