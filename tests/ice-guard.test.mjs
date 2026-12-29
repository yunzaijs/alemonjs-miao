import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

function profile(id) {
  return {
    id,
    level: 80,
    cons: 6,
    talent: { a: 6, e: 10, q: 10 },
    passiveLevel: 10,
    combat: { def: 2400, atk: 3000, hp: 8000, crit_rate: 0.4, crit_dmg: 1, atkBase: 1000, hpBase: 2000, defBase: 1000 }
  };
}
const values = d => d.ice.lines.map(x => x.value);

test('护盾入口只接收对应形态，保留同袍参数边界', () => {
  for (const name of ['三月七', '杰帕德', '砂金', '开拓者·存护', '星·存护', '穹·存护']) {
    assert.equal(rules.srShield.exec('/星铁' + name + '星魂套装光锥护盾 100000001')?.groups.character, name);
  }
  for (const name of ['三月七·巡猎', '开拓者', '杰帕德护盾 同袍攻击3000', '符玄', '丹恒·腾荒']) {
    assert.ok(!rules.srShield.test('/星铁' + name + '护盾'));
  }
  assert.ok(!rules.srShield.test('/星铁三月七护盾 同袍攻击3000'));
});

test('三月七 · 入场盾吃套装，四魂只改变反击，六魂回复以受盾人为准', () => {
  const a = profile(1001);
  const base = damage('sr', a);
  assert.deepEqual(values(base), ['3回合', '2次', '50% · 1回合', '攻击力 60%']);
  a.iceTraces = ['纯洁', '加护', '冰咒'];
  a.artifacts = [1, 2, 3, 4].map(pos => ({ pos, setId: 103 }));
  const d = damage('sr', a, '星魂套装');
  assert.equal(d.shield.value, 2554);
  assert.deepEqual(
    d.rows.map(x => x.normal),
    [1500, 2250, 1860]
  );
  assert.deepEqual(values(d), ['4回合 · 净化1项', '生命上限4% + 106', '1,075', '3次 · 追加30%防御', '能量 +6', '65% · 1回合', '攻击力 60%']);
  a.cons = 2;
  const two = damage('sr', a, '星魂');
  assert.equal(two.rows.at(-1).normal, 1500);
  assert.ok(values(two).includes('896'));
  assert.ok(!two.notes.some(n => n.includes('六魂')));
});

test('杰帕德 · 只在解锁战意时转攻击，复活不溢出生命上限', () => {
  const a = profile(1104);
  const base = damage('sr', a);
  assert.equal(base.rows[0].normal, 1500);
  assert.ok(values(base).includes('4,000 · 50%'));
  a.iceTraces = ['战意', '统领', '刚正'];
  const d = damage('sr', a, '星魂');
  assert.deepEqual(
    d.rows.map(x => x.normal),
    [1920, 3840]
  );
  assert.equal(d.shield.value, 1680);
  assert.deepEqual(values(d), ['3回合', '攻击 +840', '8,000 · 100%', '速度 −20%', '+20%', '100% · 1回合', '攻击力 60%']);
  a.passiveLevel = 12;
  assert.ok(values(damage('sr', a, '星魂')).includes('8,000 · 100%'));
  delete a.passiveLevel;
  delete a.talent.e;
  assert.deepEqual(values(damage('sr', a, '星魂')), ['3回合', '攻击 +840', '+20%']);
  delete a.combat.def;
  assert.match(damage('sr', a), /缺少防御力/);
});
