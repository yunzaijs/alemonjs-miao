import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRank, getAbyssRank } from '../lib/model/miao/lelaerApi.js';
import { bannerHistory } from '../lib/model/miao/bannerData.js';

test('社区各指标独立过滤，零与缺失分开，难度合并取总有效样本', () => {
  const raw = {
    tips: '难度5&6总有效样本1,000份，难度6有效样本200份',
    has_list: [
      { name: '甲', use_rate: '0', own_rate: 100, use: '50', collection: '-' },
      { name: '乙', use_rate: null, own_rate: 60, use: 1001, collection: 0 },
      { name: '丙', use_rate: -1, own_rate: 101, use: '', collection: 7 },
      { name: '丁', use_rate: ' ', own_rate: null, use: 2.3, collection: 2.5 }
    ]
  };
  const values = k => normalizeRank(raw, k).data.map(x => [x.name, x.rate]);
  assert.deepEqual(values('usage'), [['甲', 0]]);
  assert.deepEqual(values('appearance'), [['甲', 5]]);
  assert.deepEqual(values('ownership'), [
    ['甲', 100],
    ['乙', 60]
  ]);
  assert.deepEqual(values('constellation'), [
    ['丁', 2.5],
    ['乙', 0]
  ]);
  assert.deepEqual(normalizeRank({ ...raw, tips: null }, 'appearance').data, []);
});
test('损坏缓存重查，同源并发合并，只有持有率也可缓存', async t => {
  const old = globalThis.ioRedis;
  let cache = '{',
    hits = 0;
  globalThis.ioRedis = {
    get: async () => cache,
    setex: async (k, ttl, v) => {
      cache = v;
    }
  };
  t.after(() => {
    globalThis.ioRedis = old;
  });
  t.mock.method(globalThis, 'fetch', async () => {
    hits++;
    return Response.json({ has_list: [{ name: '甲', own_rate: 13 }] });
  });
  const [a, b] = await Promise.all([getAbyssRank('abyss', 'usage'), getAbyssRank('abyss', 'ownership')]);
  assert.equal(a.data.length, 0);
  assert.deepEqual(await getAbyssRank('abyss', 'ownership'), b);
  assert.equal(b.data[0].rate, 13);
  assert.equal(hits, 1);
});
test('复刻按东八区日期合并双池，分离武器，排除未来和集录，提示缺档', () => {
  const base = { from: '2025-01-01T20:00:00Z', to: '2025-01-21T00:00:00Z', version: '5.3', type: 301, upOrangeList: [1], upPurpleList: [2] };
  const events = [
    base,
    { ...base, type: 400, upOrangeList: [3], upPurpleList: ['2'] },
    { ...base, type: 302, upOrangeList: [4], upPurpleList: [] },
    { ...base, type: 500, upOrangeList: [5] },
    { ...base, from: '2025-03-10T00:00:00Z', to: '2025-03-29T00:00:00Z' },
    { ...base, from: '2025-06-10T00:00:00Z', to: '2025-06-29T00:00:00Z' }
  ];
  const history = weapon =>
    bannerHistory(
      events,
      [1, 2, 3, 4, 5].map(id => ({ name: String(id), id })),
      weapon,
      Date.parse('2025-04-01')
    );
  const { list, source, through } = history(false);
  assert.equal(list.length, 3);
  assert.deepEqual(
    list.find(x => x.name === '2').records.map(r => r.start),
    ['2025-03-10', '2025-01-02']
  );
  assert.match(source, /缺档区间/);
  assert.equal(through, '2025-03-29');
  assert.deepEqual(
    history(true).list.map(x => x.name),
    ['4']
  );
});
