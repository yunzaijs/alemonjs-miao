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
  combat: { atk: 3000, atkBase: 1000, crit_rate: 0.5, crit_dmg: 1.5, spd: 138 },
  aidTraces: { spark: true, ignite: true, command: true, army: true, ward: true, arrival: true }
});
function read(a, name) {
  const before = structuredClone(a);
  const d = damage('sr', name ? { ...a, weapon: { name, affix: 1 } } : a, name ? '光锥' : '');
  assert.deepEqual(a, before);
  assert.ok(d.aid, typeof d === 'string' ? d : a.name);
  assert.equal(miaoRouteRules.srSupport.exec('/星铁' + a.name + '光锥辅助 100000210')?.groups.character, a.name);
  return { ...d, values: d.aid.effects.map(x => x.value) };
}
test('艾丝妲 · 五层转化与灼烧按单次独立结算', () => {
  const a = make(1009, '艾丝妲');
  const d = read(a, '与行星相会');
  assert.deepEqual(d.values, ['+14%', '+70%', '+50 点', '+18%']);
  assert.equal(d.atk, 3700);
  assert.equal(d.harmony[0].label, '全队火增伤');
  assert.equal(d.rows[2].ratio, 250);
  assert.equal(d.rows[3].expected, Math.round(3700 * 0.5 * 1.3 * 0.5));
  assert.equal(d.rows[3].hitRate, 0);
  assert.ok(d.notes.every(n => !n.includes('吞火')));
  delete a.aidTraces;
  assert.equal(read(a).rows.length, 3);
});
test('布洛妮娅、星期日 · 暴伤转化区分队友和全队，缺少技能等级不生成增益', () => {
  const a = make(1101, '布洛妮娅');
  assert.equal(read(a).crit, 1);
  assert.equal(read(a, '游戏尘寰').values[2], '+44%');
  assert.equal(read(a, '如果时间是一朵花').values[2], '+51.68%');
  const b = make(1313, '星期日');
  assert.deepEqual(read(b).values, ['+30%', '+80%', '+20%', '+57%', '+20%']);
  delete b.talent.a;
  assert.equal(read(b).rows.length, 0);
  assert.equal(read(b).values[3], '+57%');
  delete b.talent.q;
  assert.deepEqual(read(b).values.slice(3), ['—']);
});
test('停云与寒鸦 · 加攻上限、首回合速度读取光锥后的属性', () => {
  const a = make(1202, '停云');
  assert.equal(read(a, '齐颂').values[1], '+770 点');
  assert.equal(read(a).rows[0].bonus, 0.4);
  const b = make(1215, '寒鸦');
  assert.equal(read(b).values[0], '+27.6 点');
  assert.equal(read(b, '调和').values[0], '+30 点');
  assert.equal(read(b, '回到大地的飞行').harmony[1].value, '+45%');
  delete b.combat.spd;
  assert.equal(read(b).values[0], '—');
});
test('知更鸟 · 协奏加攻只计一次，固定双暴不受面板和临时暴伤影响', () => {
  const a = make(1309, '知更鸟');
  const r = read(a, '如果时间是一朵花');
  assert.equal(r.values[1], '+884 点');
  assert.equal(r.rows[1].hitRate, 1);
  assert.equal(r.rows[1].critDamage, 1.5);
  assert.equal(r.rows[1].expected, Math.round(3884 * 1.2 * 0.5 * 1.5 * 2.5));
  assert.equal(r.rows[1].expected, r.rows[1].baseline);
  assert.ok(r.rows[0].expected > r.rows[0].baseline);
});
test('刻律德菈 · 金血两项条件独立，来者按每百点转化且封顶', () => {
  const a = make(1412, '刻律德菈');
  const r = read(a, '金血铭刻的时代');
  assert.deepEqual(r.values, ['+720 点', '+72%', '+10%', '+180%']);
  assert.deepEqual(
    r.harmony.map(e => e.value),
    ['+54%', '+1 战技点']
  );
  a.combat.atk = 2099;
  assert.equal(read(a).values[3], '+0%');
  a.combat.atk = 4500;
  assert.equal(read(a).values[3], '+360%');
});
