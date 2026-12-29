import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const combat = { atk: 2000, atkBase: 1000, hp: 6000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110 };
const unit = (id, cons = 6) => ({ id, level: 80, cons, talent: { a: 6, e: 10, q: 10 }, passiveLevel: 10, combat });
const rows = (id, mode = '星魂', cons = 6) => damage('sr', unit(id, cons), mode).rows;
test('虚无 · 易伤、层数和光锥可同时选择', () => {
  for (const [name, state] of [
    ['卡芙卡', '队伍易伤后'],
    ['桂乃芬', '吞火4层'],
    ['椒丘', '满层结界'],
    ['桑博', '终结技后']
  ]) {
    const route = miaoRouteRules.profileDetail.exec('/星铁' + name + '星魂' + state + '光锥伤害' + (name === '卡芙卡' ? ' 桑博' : '') + ' 100000311');
    assert.equal(route?.groups.character, name);
    assert.equal(route?.groups.stance, '星魂' + state + '光锥');
  }
});
test('卡芙卡 · 先加触电倍率再引爆，队友增伤只计一次，队友易伤与一魂相加', () => {
  const wind = { ...unit(1108, 0), name: '桑博' };
  const report = damage('sr', unit(1005), '星魂队伍易伤', '桑博', [wind]);
  const skill = report.rows[5];
  assert.equal(skill.ratio, 334.5);
  assert.equal(skill.solo, 5436);
  assert.deepEqual(
    skill.contributions.map(x => x.amount),
    [6690, 3900]
  );
  assert.equal(skill.normal, 10590);
  assert.equal(rows(1005, '强化星魂')[4].normal, Math.round(4460 * 1.33 * 1.3));
  assert.equal(rows(1005, '星魂', 1)[4].normal, 3770);
  assert.equal(rows(1005, '')[4].normal, 2900);
});
test('裂伤、风化与灼烧 · 额外引爆按每段独立计算', () => {
  assert.equal(rows(1111).at(-1).ratio, 27.04);
  assert.equal(rows(1111, '星魂', 4).length, 4);
  assert.deepEqual(
    rows(1108)
      .slice(3)
      .map(x => x.ratio),
    [67, 335, 336, 26.8]
  );
  assert.equal(rows(1210)[4].ratio, 237.55136);
  assert.equal(rows(1210, '')[3].ratio, 218.208);
});
test('椒丘 · 逐层减抗和结界易伤分区', () => {
  const res = damage('sr', unit(1218), '星魂满层结界');
  assert.equal(res.rows[3].ratio, 480);
  assert.equal(res.rows[3].normal, Math.round(4800 * 1.4 * 1.27 * (1 + 0.15 + 8 * 0.05)));
  assert.match(damage('sr', unit(1218, 5), '星魂烬煨9层'), /星魂 6/);
});
test('瓦尔特 · 失重强化版保留五段，双暴仅加战技和终结技', () => {
  assert.deepEqual(
    rows(1004)
      .slice(2)
      .map(x => x.ratio),
    [288, 150, 60, 50, 57.6]
  );
  const pro = rows(1004, '强化星魂');
  assert.equal(pro[2].expected, 11466);
  assert.equal(pro.at(-1).expected, 1268);
});
test('赛飞儿 · 已记录的真实伤害不会二次放大，老主顾附伤不享受追击加成', () => {
  const x = damage('sr', unit(1406), '星魂', '', [], 80, { value: 100000, targets: 3 });
  assert.equal(x.rows[2].trueDamage, 50000);
  assert.equal(x.rows[4].trueDamage, 25000);
  assert.equal(x.rows.at(-1).normal, 910);
  assert.equal(x.rows[5].normal, 12285);
});
test('银狼与黑天鹅 · 强化版易伤和层数上限独立', () => {
  assert.equal(rows(1006, '星魂', 2)[0].normal, 1000);
  assert.equal(rows(1006).at(-1).ratio, 100);
  assert.equal(rows(1006, '强化星魂')[0].normal, 3499);
  assert.equal(rows(1307).at(-1).ratio, 840);
  assert.deepEqual(
    rows(1307, '强化星魂')
      .slice(-2)
      .map(x => x.ratio),
    [600, 1080]
  );
  assert.equal(rows(1307, '强化星魂').at(-1).normal, 18000);
});
