import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
import { healing } from '../lib/model/miao/healing.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const unit = (id, cons = 6) => ({
  id,
  cons,
  level: 80,
  memoSkill: 6,
  memoTalent: 6,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { atk: 2000, atkBase: 1000, hp: 6000, hpBase: 2000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110 }
});
const report = (id, cons = 6) => damage('sr', unit(id, cons), '星魂');
const rain = (actor, n) => damage('sr', actor, '星魂', '', [], 80, undefined, undefined, n);
test('记忆入口 · 独立等级与累计治疗只作用于对应角色', () => {
  const rule = miaoRouteRules.profileDetail;
  assert.equal(rule.exec('/星铁遐蝶忆灵光锥伤害').groups.stance, '忆灵光锥');
  assert.equal(rule.exec('/星铁风堇星魂伤害2 累计治疗50000 100000346').groups.accumulated, '50000');
  assert.equal(rule.test('/星铁风堇忆灵伤害 累计治疗0'), false);
  assert.match(rain(unit(1407), 2000), /风堇/);
  assert.match(damage('sr', unit(1005), '忆灵'), /记忆角色/);
  assert.match(rain({ ...unit(1409), memoSkill: undefined }, 50000), /等级/);
  const d = damage('sr', { ...unit(1407), memoSkill: undefined, memoTalent: undefined }, '星魂');
  assert.equal(d.rows.length, 4);
  assert.equal(d.rows.filter(r => r.memoLabel === '忆灵技').length, 0);
});
test('遐蝶 · 战技前后分开，低血倍率只给指定技能，离场六段或九段', () => {
  const six = report(1407);
  assert.deepEqual(
    six.rows.map(x => x.ratio),
    [50, 50, 30, 50, 40, 24, 28, 34, 360]
  );
  assert.equal(six.rows[0].normal, 1800);
  assert.equal(six.rows.at(-1).normal, Math.round(6000 * 3.6 * 1.6 * 1.4 * 0.5 * 1.4));
  assert.equal(report(1407, 1).rows.at(-1).ratio, 240);
  assert.equal(damage('sr', unit(1407), '').rows.length, 2);
});
test('长夜月 · 忆灵生命减半，首击在至暗之前，16点忆质单列', () => {
  const d = report(1413);
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [50, 100, 25, 40, 96]
  );
  assert.equal(d.rows[0].normal, 2700);
  assert.equal(d.rows[1].normal, 8100);
  assert.equal(d.rows[4].normal, Math.round(6000 * 0.96 * 0.5 * 1.5 * 2.1 * 1.3 * 1.2));
});
test('星和穹 · 迷迷六魂固定暴击限终结技，声援不会叠两次', () => {
  for (const id of [8007, 8008]) {
    const d = report(id);
    assert.equal(d.rows[0].normal, 1280);
    assert.equal(d.rows[1].critical, d.rows[1].expected);
    assert.notEqual(d.rows[0].critical, d.rows[0].expected);
    assert.equal(d.rows[4].ratio, 234);
    assert.notEqual(report(id, 5).rows[1].critical, report(id, 5).rows[1].expected);
  }
});
test('昔涟 · 真我集火含一次群攻，满层只改变弹射，关闭星魂时移除专属行', () => {
  const d = report(1415);
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [50, 60, 60, 960, 3120]
  );
  assert.equal(d.rows.at(-1).soulOnly, true);
  assert.equal(d.rows[0].normal, 2664);
  assert.equal(damage('sr', unit(1415), '忆灵').rows.at(-1).ratio, 240);
  assert.equal(report(1415, 3).rows.length, 4);
});
test('阿格莱雅 · 本人和衣匠独立速度档，七层速度只加连携', () => {
  const d = report(1402);
  assert.equal(d.rows[1].normal, 3843);
  assert.equal(d.rows[2].normal, 5590);
  assert.equal(d.rows[5].normal, 1922);
  assert.equal(d.rows[1].memoPet, false);
  assert.equal(d.rows[2].memoPet, true);
  assert.ok(inspectDamage(unit(1402), d, 2).attrs.some(x => x.key === 'spd'));
});
test('风堇 · 累计治疗独立于生命，战技与一魂攻击后回复分列', () => {
  const a = unit(1409);
  const d = rain(a, 50000);
  assert.equal(d.rows[1].normal, 20400);
  assert.equal(rain({ ...a, combat: { ...a.combat, hp: 12000 } }, 50000).rows[1].normal, 20400);
  assert.equal(rain(a, 100000).rows[1].normal, 40800);
  assert.ok(inspectDamage(a, d, 2).attrs.every(x => x.key !== 'hp'));
  assert.equal(healing(a, false, undefined, 6).heals.at(-1).value, 656);
  assert.equal(healing(a).heals.length, 4);
  assert.equal(d.heals.at(-1).value, 656);
  assert.equal(healing({ ...a, stormTrace: true, combat: { ...a.combat, spd: 225 } }, false, undefined, 6).heals.at(-1).value, 820);
});
test('晴歌 · 忆灵入口复用晴空乐手', () => {
  const singer = { ...unit(1512), musicianSkill: 6, musicianTalent: 6 };
  const alt = damage('sr', singer, '忆灵');
  assert.ok(alt.rows.some(row => row.memoPet && row.expected > 0));
  assert.deepEqual(alt.rows, damage('sr', singer).rows);
});
