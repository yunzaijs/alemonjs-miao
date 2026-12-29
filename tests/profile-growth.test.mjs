import assert from 'node:assert/strict';
import test from 'node:test';
import { profileGrowth } from '../lib/model/miao/profileGrowth.js';
import { growthRequest } from '../lib/model/miao/growthRequest.js';
import { growth } from '../lib/model/miao/growth.js';
import { theaterStage } from '../lib/model/miao/theaterStage.js';
import { equipmentPlan } from '../lib/model/miao/equipment.js';
const saved = { avatar: { name: '胡桃', level: 80, ascension: 5, talent: { a: 8, e: 7, q: 7 } }, uid: '1', at: '12:30' };
const request = target => growthRequest('/养成计算 胡桃 ' + target);
test('私聊面板按当前天赋补齐突破，原数据不变', () => {
  const before = JSON.stringify(saved);
  const origin = profileGrowth(request('天赋10'), saved);
  assert.ok(origin.personal && !origin.skillsOnly);
  assert.match(origin.notice, /补足/);
  const d = growth('gs', '胡桃', origin.args);
  assert.deepEqual(d.from, [80, 1, 8, 7, 7]);
  assert.deepEqual(d.to, [80, 1, 10, 10, 10]);
  assert.deepEqual(d.promoted, [false, true]);
  assert.equal(d.exp, 0);
  assert.ok(d.rows.some(r => r.name === '未熟之玉' && r.counts[0] === 20));
  const levels = profileGrowth(request('等级90'), saved);
  assert.deepEqual(growth('gs', '胡桃', levels.args).to, [90, 1, 8, 7, 7]);
  const skill = profileGrowth(request('天赋10'), { ...saved, avatar: { ...saved.avatar, ascension: 6 } });
  assert.ok(skill.skillsOnly);
  assert.equal(JSON.stringify(saved), before);
});
test('缺失和超过目标回到通用预算，显式区间始终优先', () => {
  for (const target of ['等级70', '天赋 7 6 6', '等级70-90']) {
    const input = request(target),
      result = profileGrowth(input, saved);
    assert.equal(result.personal, false);
    assert.equal(result.args, input.args);
  }
  for (const avatar of [
    { ...saved.avatar, name: '甘雨' },
    { ...saved.avatar, ascension: undefined },
    { ...saved.avatar, talent: { a: 7, e: 5, q: 0 } }
  ]) {
    assert.equal(profileGrowth(request('天赋10'), { ...saved, avatar }).personal, false);
  }
});
test('低星武器满级经验、材料及 70 级上限', () => {
  const stages = [20, 40, 50, 60].map(level => ({ level, materials: ['甲', '乙', '丙'].map(name => ({ name, num: 1 })) }));
  for (const [tag, exp] of [
    ['一星', 719875],
    ['二星', 1079675]
  ]) {
    const data = { game: 'gs', tags: [tag], info: { stages } };
    const plan = equipmentPlan(data, '');
    assert.equal(plan.exp, exp);
    assert.equal(plan.to, 70);
    assert.equal(plan.ore, tag === '一星' ? 72 : 108);
    assert.equal(plan.mora, tag === '一星' ? 91987 : 142967);
    assert.equal(plan.materials[0].num, 4);
    assert.match(equipmentPlan(data, '90'), /70/);
    assert.match(equipmentPlan(data, '70+'), /突破/);
    assert.deepEqual(equipmentPlan(data, '60+到70').caps, []);
  }
});
test('剧诗使用真实场次与月份边界，不补造早期圣牌场次', () => {
  const first = theaterStage('202407'),
    later = theaterStage('202612');
  assert.equal(first.previous, undefined);
  assert.deepEqual(
    first.rows.map(r => r.act),
    [3, 6, 8]
  );
  assert.equal(first.rows[0].enemies[0], '翠翎恐蕈');
  assert.deepEqual(
    later.rows.filter(r => r.challenge).map(r => r.act),
    [4, 7]
  );
  assert.equal(theaterStage('上期', Date.parse('2026-12-31T20:00Z')).month, '202612');
  assert.match(theaterStage('202613'), /暂未/);
});
