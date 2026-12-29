import test from 'node:test';
import assert from 'node:assert/strict';
import { setEffects, miyabiBuffs } from '../lib/model/miao/zzzCombat.js';
import { estimate, fullBuffs } from '../lib/model/miao/zzzPanel.js';
import { batchPanels, targets } from '../lib/model/miao/zzzBatch.js';
const disks = name => Array.from({ length: 4 }, (_, i) => ({ slot: String(i + 1), name: name + '[' + (i + 1) + ']' }));
const p = {
  id: '1091',
  name: '雅',
  rank: '2',
  level: '60',
  weapon: { name: '霰落星殿', star: '1' },
  skills: [{ type: '0', level: '12' }],
  properties: [
    { name: '冰属性伤害加成', value: '30%' },
    { name: '异常掌控', value: '115' },
    { name: '攻击力', base: '1000', value: '2500' },
    { name: '暴击率', value: '70%' },
    { name: '暴击伤害', value: '100%' }
  ],
  disks: disks('折枝剑歌')
};
test('四件套检查独立槽位、阈值、基础攻击和招式范围', () => {
  assert.equal(setEffects(p).cd, 0.3);
  assert.equal(setEffects({ ...p, properties: [{ name: '异常掌控', value: '114' }] }).cd, 0);
  assert.equal(setEffects({ ...p, disks: p.disks.slice(0, 3) }).crit, 0);
  assert.equal(setEffects({ ...p, disks: [...p.disks, p.disks[0]] }), null);
  const effect = name => setEffects({ ...p, disks: disks(name) });
  assert.equal(effect('啄木鸟电音').attack, 270);
  assert.equal(effect('激素朋克').attack, 250);
  assert.equal(effect('河豚电音').attack, 150);
  assert.equal(effect('河豚电音').boost('终结技：名残雪'), 0.2);
  assert.equal(effect('极地重金属').boost('普通攻击：霜月'), 0.4);
  assert.equal(effect('极地重金属').boost('终结技：名残雪'), 0);
});
test('星见雅霜月按蓄力阶段忽略防御，暴击与套装独立，排除风花物理段', () => {
  const b = fullBuffs(p);
  assert.equal(b.crit, 0.27);
  assert.equal(b.forHit('普通攻击：霜月', '三段蓄力斩击伤害倍率').extra, 0.8);
  assert.equal(b.forHit('普通攻击：霜月', '三段蓄力斩击伤害倍率').ignore, 0.36);
  assert.equal(b.forHit('普通攻击：霜月', '一段蓄力斩击伤害倍率').ignore, 0.12);
  assert.equal(b.forHit('普通攻击：风花', '三段伤害倍率').resist, 0);
  assert.equal(miyabiBuffs({ ...p, rank: '0' }).crit, 0);
  assert.equal(miyabiBuffs({ ...p, weapon: { name: '霰落星殿', star: '0' } }), null);
  const rate = name => ({ name, param: { a: { main: 10000, growth: 0, format: '%' } } });
  const agent = {
    data: {
      id: 1091,
      passive: { level: {} },
      skill: {
        basic: {
          description: [
            { name: '普通攻击：风花', desc: '物理伤害与烈霜伤害', param: [rate('一段伤害倍率'), rate('三段伤害倍率')] },
            { name: '普通攻击：霜月', desc: '烈霜伤害', param: [rate('三段蓄力斩击伤害倍率')] }
          ]
        }
      }
    }
  };
  const hits = estimate(p, agent, '满层伤害').result;
  assert.equal(hits.length, 2);
  assert.equal(hits[0].base, 3450);
  assert.equal(hits[1].base, Math.round((2500 * 2.6 * 1.5) / 1.64));
  assert.equal(estimate(p, agent, '弱点伤害').result.length, 3);
});
test('批量解析时按 ID 合并别名，单项失败不影响其他项，变更会话禁止回复', async () => {
  const calls = [];
  let current = true;
  const source = {
    current: async () => current,
    rows: [p, { id: '1191', name: '艾莲' }],
    detail: async id => {
      calls.push(id);
      if (id === '1191') throw Error();
      return { ...p, disks: [] };
    }
  };
  const rows = await batchPanels(source, targets('星见雅 雅、鲨鱼妹，艾莲,未知'));
  assert.deepEqual(calls, ['1091', '1191']);
  assert.deepEqual(
    rows.map(x => x.error),
    ['', '详情读取失败', '名单中没有唯一匹配']
  );
  await assert.rejects(batchPanels(source, Array(7).fill('雅')));
  current = false;
  await assert.rejects(batchPanels(source, ['雅']));
  assert.equal(calls.length, 2);
});
