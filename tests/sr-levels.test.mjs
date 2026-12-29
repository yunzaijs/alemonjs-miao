import { test } from 'node:test';
import assert from 'node:assert/strict';
import { growth } from '../lib/model/miao/growth.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

test('新增逐级表按角色与节点取最后一级的材料，开拓者共用同一命途费用', () => {
  const last = (role, step, expected, counts) => {
    const d = growth('sr', role, step);
    assert.equal(d.money, expected, role);
    assert.deepEqual(
      d.rows.map(r => r.counts[0]),
      counts
    );
    assert.equal(d.exp, 0);
  };
  last('砂金•戏浪', '80 80 6 10 10 10 9 到 80 80 6 10 10 10 10', 250000, [12, 4]);
  last('知更鸟•晴歌', '80 80 6 10 10 10 6 5 到 80 80 6 10 10 10 6 6', 140000, [6, 2]);
  last('远坂凛', '80 80 6 10 10 9 到 80 80 6 10 10 10', 300000, [14, 1, 1]);
  for (const role of ['星·欢愉', '穹·欢愉']) last(role, '80 80 6 10 10 10 9 到 80 80 6 10 10 10 10', 200000, [9, 2]);
});
test('限定晋阶时不计算技能，满级预算和分段预算可对账', () => {
  for (const [role, amount] of [
    ['绯英', 2568000],
    ['知更鸟•晴歌', 2529500],
    ['穹·欢愉', 2054400],
    ['Archer', 2505500]
  ]) {
    const full = growth('sr', role, '');
    assert.equal(full.money, amount);
    const first = growth('sr', role, '60+ 60'),
      second = growth('sr', role, '60+ 60 到 80 80');
    assert.equal(first.money + second.money, amount);
    const asc = growth('sr', role, '60+ 60 到 80 80', true);
    assert.ok(asc.money < second.money);
    assert.deepEqual(asc.gear, second.gear);
    assert.equal(asc.exp, second.exp);
    assert.deepEqual(asc.promoted, [true, false]);
    assert.equal(asc.missingTraces, false);
  }
  assert.equal(growth('sr', '星神★阿哈', '').missingTraces, true);
  assert.equal(growth('sr', '星神★阿哈', '').money, 308000);
  assert.match(growth('sr', '绯英', '80 80 6', true), /只填角色/);
});
test('晋阶预算与养成、素材和原神入口互斥', () => {
  const command = '/星铁砂金·戏浪晋阶预算 60+ 60 到 80 80';
  assert.equal(rules.srPromotion.exec(command).groups.args.trim(), '60+ 60 到 80 80');
  assert.ok(!rules.growth.test(command) && !rules.srGuide.test(command));
  for (const cmd of ['/原神胡桃晋阶预算', '/星铁绯英养成材料', '/星铁养成材料', '/星铁星神★阿哈全行迹材料']) assert.ok(!rules.srPromotion.test(cmd));
});
