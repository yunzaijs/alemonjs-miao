import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareGachaArt, parseGachaLink, queryGacha, analyzeAllGacha } from '../lib/model/miao/gachaLog.js';
import router from '../lib/router.js';
const link = 'https://webstatic.mihoyo.com/hkrpg/event/gacha/index.html?game_biz=hkrpg_cn&authkey=a%2Bb%3D&region=prod_gf_cn#/log';
const access = parseGachaLink(link);
test('仅接收官方抽卡链接，充值链接归米哈游账号服务', () => {
  const match = text => router.current[0].children.filter(r => r.regular.test(text)).length;
  assert.equal(match(link), 1);
  assert.equal(match('/星铁联动角色池记录 第2页'), 1);
  assert.equal(match('https://user.mihoyo.com/?authkey=test'), 0);
  assert.equal(match(link.replace('mihoyo.com', 'mihoyo.com.example.org')), 0);
  assert.equal(access.key, 'a+b=');
  for (const invalid of [link.replace('hkrpg_cn', 'other'), link.replace('a%2Bb', '%XX'), link.replace('a%2Bb', 'a&authkey=b'), link.replace('https', 'http')])
    assert.equal(parseGachaLink(invalid), null);
});
test('按用户和游戏隔离，分页失败或角色不匹配不替换存档，联动池参与汇总', async t => {
  const old = globalThis.ioRedis;
  t.after(() => {
    globalThis.ioRedis = old;
  });
  const store = new Map([['data:miao:gacha:authkey:123', 'legacy']]);
  const get = k => store.get(k) ?? null;
  globalThis.ioRedis = {
    get,
    mget: async (...keys) => keys.map(get),
    eval: async (_, n, k1, k2, b1, b2, data, key) => {
      assert.equal(n, 2);
      if ((get(k1) ?? '') !== b1 || (get(k2) ?? '') !== b2) return 0;
      store.set(k1, data);
      if (key) store.set(k2, key);
      return 1;
    }
  };
  let mode = 'normal',
    calls = 0;
  t.mock.method(globalThis, 'fetch', async input => {
    const url = new URL(input),
      q = url.searchParams;
    calls++;
    assert.equal(url.hostname, 'public-operation-hkrpg.mihoyo.com');
    assert.equal(q.get('authkey'), 'a+b=');
    if (mode === 'fail' && q.get('end_id') !== '0') return Response.json({ retcode: -101 });
    const type = q.get('gacha_type');
    const list = Array.from({ length: mode === 'fail' || mode === 'loop' ? 20 : 1 }, (_, i) => ({
      uid: mode === 'wrong' && type === '22' ? '456' : '123',
      name: '姬子',
      item_type: '角色',
      rank_type: '5',
      gacha_type: type,
      time: '2026-01-01',
      id: String(9007199254740999n + BigInt(i))
    }));
    return Response.json({ retcode: 0, data: { list } });
  });
  const result = await queryGacha('me', '123', 'sr', access);
  assert.equal(calls, 5);
  assert.equal(analyzeAllGacha(result.pools, 'sr').totalFive, 5);
  assert.equal(analyzeAllGacha(result.pools, 'sr', 21).totalCount, 1);
  const snapshot = [...store];
  for (const args of [
    ['other', '123', 'sr'],
    ['me', '123', 'gs'],
    ['me', '234', 'sr']
  ])
    assert.deepEqual((await queryGacha(...args)).pools, {});
  assert.equal(calls, 5);
  for (const [kind, reason] of [
    ['wrong', /不一致/],
    ['fail', /过期/],
    ['loop', /未完成/]
  ]) {
    mode = kind;
    const refreshed = await queryGacha('me', '123', 'sr');
    assert.match(refreshed.notice, reason);
    assert.deepEqual([...store], snapshot);
  }
});

test('同一批次按名称去重，角色、光锥和武器使用不同目录', async () => {
  const names = [
    { name: '姬子', itemType: '角色' },
    { name: '姬子', itemType: '角色' },
    { name: '银河铁道之夜', itemType: '光锥' },
    { name: '天空之刃', itemType: '武器' }
  ];
  const calls = [];
  await prepareGachaArt([{ fiveStarList: names }], 'sr', async (rows, kind) => {
    calls.push(kind);
    assert.equal(rows.length, 1);
    rows[0].icon = kind;
  });
  assert.deepEqual(calls, ['sr', 'lightCone', 'weapon']);
  assert.deepEqual(
    names.map(i => i.faceImg),
    ['sr', 'sr', 'lightCone', 'weapon']
  );
});
