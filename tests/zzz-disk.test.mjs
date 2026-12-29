import assert from 'node:assert/strict';
import test from 'node:test';
import { diskReport } from '../lib/model/miao/zzzDisk.js';
import { assignments } from '../lib/model/miao/zzzWeights.js';
import { ellenBuffs, estimate } from '../lib/model/miao/zzzPanel.js';
const sub = (id, value) => ({ id: String(id), name: String(id), value: String(value) });
const d = { slot: '1', rarity: 'S', level: '15', main: [sub(11103, 2200)], subs: [sub(20103, '14.4%'), sub(21103, '4.8%'), sub(12102, '3%'), sub(12103, 19)] };
const panel = {
  id: '1191',
  rank: '2',
  level: '60',
  skills: [
    { type: '0', level: '12' },
    { type: '5', level: '6' }
  ],
  weapon: { name: '深海访客', star: '1' },
  properties: [
    { name: '攻击力', base: '1200', value: '2000' },
    { name: '暴击率', value: '80%' },
    { name: '暴击伤害', value: '100%' },
    { name: '冰属性伤害加成', value: '40%' }
  ],
  disks: [d]
};
test('单盘理论上限，主词条排除，六盘齐全才评价总等级', () => {
  const report = diskReport(panel);
  assert.equal(report.rows[0].score.score, 55);
  assert.equal(report.rows[0].score.grade, 'MAX');
  assert.equal(report.grade, '—');
  assert.equal(report.rows[0].score.detail[3].w, 0.4);
  const disks = [11103, 12103, 13103, 21103, 31703, 12102].map((id, i) => ({
    ...d,
    slot: String(i + 1),
    main: [sub(id, 1)],
    subs: d.subs.filter(x => x.id !== String(id))
  }));
  const full = diskReport({ ...panel, disks });
  assert.equal(full.valid, 6);
  assert.notEqual(full.grade, '—');
  assert.equal(new Set(Object.values(assignments).flat()).size, 63);
});
test('无权重、错位、重复词条、未知稀有度与不完整数据拒绝虚假评分', () => {
  for (const patch of [
    { id: '9999' },
    { properties: [] },
    { disks: [d, d] },
    ...[{ rarity: '' }, { slot: '4' }, { subs: [...d.subs, d.subs[0]] }, { level: '0' }, { subs: [sub(12103, 10)] }].map(x => ({ disks: [{ ...d, ...x }] }))
  ])
    assert.equal(diskReport({ ...panel, ...patch }).valid, 0);
});
test('艾莲一影和深海访客双触发，二影特殊技，六影蓄力和核心按技能范围生效', () => {
  const b = ellenBuffs(panel);
  assert.equal(b.crit, 0.32);
  assert.equal(b.forHit('强化特殊技：横扫', '伤害倍率').extra, 0.6);
  assert.equal(b.forHit('终结技', '伤害倍率').extra, 0);
  assert.equal(ellenBuffs({ ...panel, rank: '6' }).forHit('冲刺攻击：冰渊潜袭', '蓄力剪击伤害倍率').boost, 4.45);
  assert.equal(ellenBuffs({ ...panel, rank: '0', weapon: null }).crit, 0);
  assert.equal(ellenBuffs({ ...panel, weapon: { name: '深海访客', star: '0' } }), null);
  const agent = {
    data: {
      id: 1191,
      passive: { level: {} },
      skill: {
        basic: {
          description: [
            { name: '普通攻击：急冻修剪法', desc: '造成冰属性伤害', param: [{ name: '伤害倍率', param: { a: { main: 10000, growth: 0, format: '%' } } }] }
          ]
        }
      }
    }
  };
  const hit = estimate(panel, agent, '满层伤害').result[0];
  assert.deepEqual([hit.base, hit.crit, hit.mean], [2340, 7020, 7020]);
  assert.equal(estimate(panel, agent, '伤害').result[0].base, 2000);
});

test('所有已映射代理人可以逐位打分，未计入重复的主词条', () => {
  const properties = ['攻击力', '防御力', '生命值'].map(name => ({ name, base: '1200', value: '2100' }));
  const disks = [11103, 12103, 13103, 21103, 31703, 12102].map((id, i) => ({ ...d, slot: String(i + 1), main: [sub(id, 1)], subs: [sub(20103, '2.4%')] }));
  for (const id of Object.values(assignments).flat()) {
    const report = diskReport({ id: String(id), properties, disks });
    assert.equal(report.valid, 6, String(id));
    assert.ok(report.sum >= 0 && report.sum <= 330);
  }
  assert.equal(diskReport({ ...panel, disks: [{ ...d, subs: [sub(11103, 112)] }] }).valid, 0);
});
