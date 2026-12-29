import test from 'node:test';
import assert from 'node:assert/strict';
import { roleSample, rankedRows, normalizeRank, usageChanges } from '../lib/model/miao/lelaerApi.js';
import { miaoRouteRules as routes } from '../lib/constants/mihoyo.js';

const name = '胡桃';
const row = { name, use: '104', own: '3669', use_rate: 2.8, own_rate: 42, collection: 2.7 };
test('优先使用合计分母，保留来源公布值，榜单和单人一致', () => {
  const tips = '难度6有效样本2,022份，难度 5 & 6 总有效样本 8,744 份';
  const has_list = rankedRows({ has_list: [row], result: [[{ rank_name: 'C', list: [{ name }] }], [{ ...row, use_rate_old: 1.1 }]] });
  const raw = { has_list, tips };
  const s = roleSample(raw, name);
  assert.equal(s.difficulty, '难度5&6');
  assert.equal(s.sample, 8744);
  assert.equal(s.appearance, 10400 / 8744);
  assert.equal(s.owned, 3669);
  assert.equal(s.own_rate, 42);
  assert.equal(s.use_rate, 2.8);
  assert.equal(s.previous, 1.1);
  assert.equal(s.collection, 2.7);
  assert.equal(normalizeRank(raw, 'appearance').data[0].rate, s.appearance);
  assert.equal(usageChanges(normalizeRank(raw).data)[0].delta, 1.7);
});
test('不拿子样本数和格式错误的总数补分母，零登场没有平均命座', () => {
  for (const tips of ['难度6有效样本2022份', '总样本10份', '有效样本2,2份', '有效样本0份']) {
    const info = roleSample({ has_list: [row], tips }, name);
    assert.equal(info.appearance, undefined);
    assert.equal(info.use_rate, 2.8);
  }
  const raw = { tips: '有效样本200份', has_list: [{ name, own: 150, use: 0, collection: 0, use_rate: 0, own_rate: 75 }] };
  assert.equal(roleSample(raw, name).appearance, 0);
  assert.equal(roleSample(raw, name).collection, undefined);
  assert.equal(normalizeRank(raw, 'constellation').data.length, 0);
  assert.equal(roleSample(null, name), undefined);
  assert.equal(roleSample(raw, '丽莎'), undefined);
  for (const use of [151, 201, -1, 2.5, '-']) assert.equal(roleSample({ ...raw, has_list: [{ name, use, own: 150 }] }, name).appearance, undefined);
});
test('社区角色与幽境分页只路由到公开统计', () => {
  assert.equal(routes.roleSample.exec('/胡桃社区统计').groups.character, name);
  assert.ok(routes.roleSample.test('/原神丽莎使用率对比'));
  for (const key of ['/星铁希儿社区统计', '/胡桃武器使用率', '/原神幽境危战']) assert.equal(routes.roleSample.test(key), false);
  for (const key of ['/原神幽境平均命座', '/幽境危战使用率变化 第2页', '/原神危战角色持有率', '/原神幽境难度6持有率'])
    assert.ok(routes.abyssUsage.test(key), key);
});

test('命座分布仅接受同一登场样本、总和与均值一致的七档数据', () => {
  const buckets = [1, 26, 37.5, 10.6, 6.7, 0, 18.3];
  const member = { ...row, ...Object.fromEntries(buckets.map((v, i) => ['c' + i + '_rate', v])) };
  const read = patch =>
    roleSample({ tips: '有效样本8744份', has_list: rankedRows({ has_list: [row], result: [[{ rank_name: 'C', list: [{ ...member, ...patch }] }]] }) }, name)
      .distribution;
  assert.deepEqual(read({}), buckets);
  for (const patch of [{ use: 0 }, { use: 103 }, { c0_rate: undefined }, { c1_rate: 1 }, { c0_rate: 19.3, c6_rate: 0 }]) assert.equal(read(patch), undefined);
});
