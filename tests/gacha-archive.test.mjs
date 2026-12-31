import test from 'node:test';
import assert from 'node:assert/strict';
import { parseArchive, exportArchive } from '../lib/model/miao/gachaArchive.js';
import { queryGacha } from '../lib/model/miao/gachaLog.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const uid = '100000001',
  row = { id: '12345678901234567890', name: '胡桃', item_type: '角色', time: '2024-02-29 00:00:00', rank_type: '5', gacha_type: '400', uigf_gacha_type: '301' };
const parse = x => parseArchive(JSON.stringify(x), 'gs', uid, [200, 301, 302, 500]);
test('按 UID 和游戏选择历史，双角色池合并，保留长 ID 和原卡池', () => {
  const account = { uid, list: [row] };
  const r = parse({ hk4e: [{ uid: '200000002', list: [] }, account], hkrpg: [{ uid, list: [] }] });
  assert.equal(r[301][0].id, row.id);
  assert.equal(r[301][0].gachaType, 400);
  assert.equal(typeof parse({ hk4e: [account, account] }), 'string');
  assert.equal(typeof parse({ hkrpg: [account] }), 'string');
  assert.deepEqual(parse([{ ...row, uid }]), r);
  assert.deepEqual(parse({ info: { uid }, list: [row] }), r);
  assert.deepEqual(parse({ uid, list: [{ ...row, authkey: 'discard' }] }), r);
  for (const change of [
    { uid: '1' },
    { uid: [uid] },
    { id: 123 },
    { rank_type: [5] },
    { rank_type: 0 },
    { gacha_type: 12 },
    { uigf_gacha_type: '302' },
    { time: '2023-02-29 00:00:00' },
    { item_type: '光锥' },
    { name: 'https://invalid/' }
  ]) {
    assert.equal(typeof parse({ uid, list: [{ ...row, ...change }] }), 'string');
  }
  assert.equal(typeof parse([row]), 'string');
  assert.equal(typeof parse({ uid, list: [row, { ...row, name: '香菱' }] }), 'string');
  assert.equal(typeof parse({ uid, list: Array(5001).fill(row) }), 'string');
  assert.equal(typeof parseArchive(' '.repeat(2097153), 'gs', uid, [301]), 'string');
});
test('离线合并保留授权，重复、切号、冲突和并发变更不覆盖历史', async t => {
  const prev = globalThis.ioRedis;
  t.after(() => {
    globalThis.ioRedis = prev;
  });
  let raw = null,
    write = 0,
    concurrent = false;
  const auth = JSON.stringify({ game: 'gs', biz: 'hk4e_cn', key: 'unchanged' });
  globalThis.ioRedis = {
    mget: async () => [raw, auth],
    get: async () => raw,
    eval: async (_, n, a, b, old, token, body, replacement) => {
      assert.equal(old, raw ?? '');
      assert.equal(token, auth);
      assert.equal(replacement, '');
      if (concurrent) return 0;
      raw = body;
      write++;
      return 1;
    }
  };
  t.mock.method(globalThis, 'fetch', () => {
    throw Error('offline');
  });
  const run = (list, active = true) =>
    queryGacha('a', uid, 'gs', undefined, undefined, { archive: JSON.stringify({ uid, list }), current: async () => active });
  const first = await run([row, row]);
  assert.deepEqual(
    first.receipt.find(x => x.received),
    { name: '角色活动祈愿', received: 2, added: 1, total: 1 }
  );
  const rich = { ...row, item_id: '10000046' };
  const conflict = { ...row, item_id: '10000047' };
  assert.equal(typeof parse({ uid, list: [rich, row, conflict] }), 'string');
  const upgraded = await run([rich]);
  assert.equal(upgraded.receipt.find(x => x.received).added, 0);
  const [file] = exportArchive(upgraded.pools, 'gs', uid, [301], '1');
  assert.match(file.name, /^UIGF4/);
  assert.deepEqual(parse(JSON.parse(file.json))[301], upgraded.pools[301]);
  const saved = raw;
  for (const bad of [conflict, { ...row, gacha_type: '301' }]) {
    assert.match((await run([bad])).notice, /冲突/);
    assert.equal(raw, saved);
  }
  assert.equal((await run([row])).receipt.find(x => x.received).added, 0);
  const next = { ...row, id: '9' };
  assert.match((await run([next, { ...row, name: '其他' }])).notice, /冲突/);
  assert.equal((await run([next], false)).receipt, undefined);
  concurrent = true;
  assert.match((await run([next])).notice, /变化/);
  assert.equal(raw, saved);
  assert.equal(write, 3);
  assert.equal(globalThis.fetch.mock.callCount(), 0);
});
test('兼容小助手指令，其他消息不接管', () => {
  for (const text of ['/获取小助手记录', '/更新提瓦特小助手抽卡历史', '/原神刷新抽卡记录', '/星铁导入跃迁记录 ' + JSON.stringify({ uid, list: [row] })])
    assert.ok(miaoRouteRules.gachaSync.test(text));
  for (const text of ['/抽卡记录', '/星铁抽卡记录', '/绝区零刷新抽卡记录', '/米游社帮助', '/原神更新抽卡记录 123'])
    assert.ok(!miaoRouteRules.gachaSync.test(text));
});
