import test from 'node:test';
import assert from 'node:assert/strict';
import { estimate, resolveAgent, panelSkills, slicePage } from '../lib/model/miao/zzzPanel.js';
const row = {
  id: '1191',
  name: '艾莲',
  full: '艾莲·乔',
  profession: '1',
  properties: [
    { name: '攻击力', value: '2,000' },
    { name: '暴击率', value: '50%' },
    { name: '暴击伤害', value: '100%' }
  ],
  skills: [0, 1, 2, 3, 5, 6].map(type => ({ type: String(type), level: String(type + 2) }))
};
const rate = name => ({ name, param: { a: { main: 10000, growth: 500, format: '%' } } });
const agent = {
  data: { id: 1191, passive: { level: {} }, skill: { basic: { description: [{ name: '普攻', param: [rate('伤害倍率'), rate('失衡倍率')] }] } } }
};
test('解析代理人简称、排除歧义及技能顺序', () => {
  assert.equal(resolveAgent([row], '鲨鱼妹'), row);
  assert.equal(resolveAgent([row, row], '艾莲'), undefined);
  assert.deepEqual(
    panelSkills(row).map(x => x.level),
    ['2', '4', '8', '3', '5', '7']
  );
  assert.deepEqual(slicePage([1, 2, 3], 5, 2).items, [3]);
});
test('已登录面板按实际技能等级只计算直伤，暴击率封顶', () => {
  const x = estimate(row, agent).result;
  assert.equal(x.length, 1);
  assert.deepEqual([x[0].base, x[0].crit, x[0].mean], [2100, 4200, 3150]);
  const properties = row.properties.map(x => (x.name === '暴击率' ? { ...x, value: '130%' } : x));
  assert.equal(estimate({ ...row, properties }, agent).result[0].mean, 4200);
  for (const patch of [{ profession: '6' }, { id: '9999' }, { skills: [] }, { properties: [] }])
    assert.deepEqual(estimate({ ...row, ...patch }, agent).result, []);
});

test('同级弱点和失衡倍率在未取整的基础伤害上计算，穿透不产生负防御', () => {
  const panel = { ...row, level: '60' };
  assert.equal(estimate(panel, agent, '弱点伤害').result[0].base, 1260);
  assert.equal(estimate(panel, agent, '失衡伤害').result[0].base, 1890);
  assert.equal(estimate({ ...panel, properties: [...row.properties, { name: '穿透率', value: '120%' }] }, agent, '弱点伤害').result[0].base, 2520);
  assert.equal(estimate({ ...panel, level: '' }, agent, '失衡伤害').result.length, 0);
});
