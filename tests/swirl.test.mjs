import { test } from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { fetchProfile } from '../lib/model/miao/enka.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const a = { id: 10000023, level: 90, combat: { atk: 1500, cpct: 0.5, cdmg: 1, pyroDmg: 0.466, mastery: 200 }, talent: { a: 9, e: 10, q: 9 } };
const k = { id: 10000047, combat: { mastery: 800 }, promoted: true };
test('万叶只使用指定值或同柜已突破的队友精通，物理不加成，反应倍率不变', () => {
  const single = damage('gs', a);
  const buff = damage('gs', a, '', '万叶', [k]);
  assert.equal(buff.rows[0].expected, single.rows[0].expected);
  assert.equal(buff.rows[1].bonus, 0.466 + 0.32);
  assert.equal(buff.rows[1].solo, single.rows[1].expected);
  assert.equal(damage('gs', a, '蒸发', '万叶700精通', [k]).rows[0].bonus, 0.466 + 0.28);
  assert.equal(damage('gs', a, '蒸发', '钟离夜兰万叶', [k]).multiplier, damage('gs', a, '蒸发').multiplier);
  assert.match(damage('gs', a, '', '万叶', [a]), /缺少万叶/);
  assert.match(damage('gs', a, '', '万叶', [{ ...k, promoted: false }]), /未解锁/);
  assert.match(damage('gs', a, '', '万叶0精通', [k]), /缺少/);
  const rule = miaoRouteRules.profileDetail;
  assert.equal(rule.exec('/香菱蒸发伤害 钟离夜兰万叶890精通 100000001').groups.team, '钟离夜兰万叶890精通');
  assert.ok(!rule.test('/香菱伤害 万叶万叶'));
});
test('从展示柜解析渔获和万叶，精炼仅影响爆发分项，暴击率封顶', async t => {
  const av = {
    avatarId: 10000023,
    propMap: { 4001: { val: '90' } },
    skillLevelMap: { 10231: 9, 10232: 10, 10235: 9 },
    fightPropMap: { 2001: 1500, 20: 0.5, 22: 1, 28: 200, 40: 0.466 },
    equipList: [{ itemId: 13415, flat: { itemType: 'ITEM_WEAPON', rankLevel: 4 }, weapon: { level: 90, affixMap: { 1: 4 } } }]
  };
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ playerInfo: {}, avatarInfoList: [av, { avatarId: 10000047, propMap: { 4001: { val: '90' } }, fightPropMap: { 28: 800 } }] })
  );
  const group = (await fetchProfile('100000001', 'gs')).avatars;
  const [actor] = group;
  assert.equal(actor.weapon.name, '「渔获」');
  const solo = damage('gs', actor);
  assert.equal(solo.rows[1].bonus, 0.466);
  assert.equal(solo.rows[1].hitRate, 0.5);
  assert.equal(solo.rows[2].hitRate, 0.62);
  assert.equal(solo.rows[2].bonus, 0.466 + 0.32);
  const report = damage('gs', actor, '', '万叶', group);
  assert.equal(report.rows[2].solo, solo.rows[2].expected);
  assert.equal(report.rows[2].bonus, 0.466 + 0.32 + 0.32);
  actor.weapon.affix = 1;
  actor.combat.cpct = 0.99;
  assert.equal(damage('gs', actor).rows.at(-1).hitRate, 1);
  assert.equal(damage('gs', actor).rows.at(-1).bonus, 0.466 + 0.16);
  actor.weapon.affix = 6;
  assert.equal(damage('gs', actor).rows.at(-1).hitRate, 0.99);
});
test('黑剑仅普攻与重击，绝弦仅战技与爆发，精炼一到五逐级对照', () => {
  for (const [name, id, affected, steps] of [
    ['黑剑', 10000042, ['a'], [20, 25, 30, 35, 40]],
    ['绝弦', 10000037, ['e', 'q'], [24, 30, 36, 42, 48]]
  ]) {
    const actor = { ...a, id };
    for (const [index, gain] of steps.entries()) {
      const report = damage('gs', { ...actor, weapon: { name, affix: index + 1 } });
      for (const x of report.rows) {
        assert.equal(x.hitRate, 0.5);
        assert.equal(x.bonus, affected.includes(x.slot) ? gain / 100 : 0);
      }
    }
  }
});
