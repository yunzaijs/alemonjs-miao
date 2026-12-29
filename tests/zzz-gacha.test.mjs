import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGachaLink } from '../lib/model/miao/gachaLog.js';
import { frequencyReport, order } from '../lib/model/miao/zzzGacha.js';
const url = 'https://webstatic.mihoyo.com/nap/event/gacha/index.html?game_biz=nap_cn&region=prod_gf_cn&authkey=test&gacha_id=pool_1';
test('调频链接校验区服、重复参数和可选活动标识', () => {
  assert.equal(parseGachaLink(url).gachaId, 'pool_1');
  assert.equal(parseGachaLink(url.replace('nap_cn', 'nap_global').replace('gf_cn', 'gf_jp')).game, 'zzz');
  for (const suffix of ['&game_biz=nap_cn', '&authkey=test', '&gacha_id=pool_2', '&region=prod_gf_us']) assert.equal(parseGachaLink(url + suffix), null);
  assert.equal(parseGachaLink(url.replace('gf_cn', 'gf_us')), null);
});
const pools = Object.fromEntries(
  order.map((type, n) => [
    type,
    Array.from({ length: 13 }, (_, i) => ({
      id: String(9007199254740993n + BigInt(n * 100 + i)),
      gachaType: type,
      itemType: '代理人',
      name: '测试',
      rankType: [2, 9].includes(i) ? 4 : 3,
      time: '2026-12-01 12:00:00'
    })).reverse()
  ])
);
const report = t => frequencyReport(pools, t, '100000001', '');
test('六频段分别计算间隔，按长 ID 排序，全等级和 S 级独立分页', () => {
  const all = report('/绝区零抽卡分析 第2页');
  assert.deepEqual([all.count, all.s, all.a, all.pages, all.items.length], [78, 12, 66, 2, 6]);
  assert.equal(all.items[0].gachaType, 1001);
  const one = report('/绝区零独家重映分析');
  assert.deepEqual(
    one.items.map(x => x.gap),
    [7, 3]
  );
  assert.deepEqual([one.channels[0].since, one.channels[0].avg], [3, '7.0']);
  assert.equal(report('/绝区零音擎回响记录 第2页').items[0].id, pools[13001][12].id);
  assert.equal(report('/绝区零调频记录').items.length, 12);
});
