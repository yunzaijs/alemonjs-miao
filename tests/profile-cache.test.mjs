import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchProfile } from '../lib/model/miao/enka.js';

const gs = { playerInfo: {}, ttl: 20, avatarInfoList: [{ avatarId: 10000046, propMap: { 4001: { val: '90' } } }] };
test('缓存遵守源 TTL，历史回退仅限原用户私聊，空展示柜立即清除', async t => {
  let now = Date.now(),
    calls = 0;
  t.mock.method(Date, 'now', () => now);
  let respond = () => Response.json(gs);
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;
    return respond();
  });
  const read = owner => fetchProfile('800000001', 'gs', { view: true, owner });
  const first = await read('A');
  assert.equal(await fetchProfile('800000001', 'gs', { localOnly: true, owner: 'B' }), null);
  assert.ok((await fetchProfile('800000001', 'gs', { localOnly: true, owner: 'A' })).cached);
  assert.equal(calls, 1);
  first.avatars[0].level = 1;
  now += 19000;
  const same = await read('A');
  assert.equal(same.cached, true);
  assert.equal(same.avatars[0].level, 90);
  assert.equal(calls, 1);
  now += 1001;
  respond = () => new Response(null, { status: 503 });
  assert.equal((await read('A')).stale, true);
  assert.equal(await read('B'), null);
  now += 31000;
  respond = () => Response.json({ playerInfo: {}, avatarInfoList: [] });
  assert.deepEqual((await read('A')).avatars, []);
  respond = () => new Response(null, { status: 503 });
  assert.equal(await read('A'), null);
});
test('连续失败跨 UID 暂停异常镜像，冷却后恢复，不让 424 影响其他账号', async t => {
  let now = Date.now(),
    mirror = 0,
    fail = 424;
  t.mock.method(Date, 'now', () => now);
  t.mock.method(globalThis, 'fetch', async url => {
    if (!url.includes('microgg')) return Response.json(gs);
    mirror++;
    return fail ? new Response(null, { status: fail }) : Response.json(gs);
  });
  for (let i = 0; i < 4; i++) assert.ok(await fetchProfile(String(110000000 + i), 'gs'));
  assert.equal(mirror, 4);
  fail = 502;
  for (let i = 4; i < 8; i++) assert.ok(await fetchProfile(String(110000000 + i), 'gs'));
  assert.equal(mirror, 7);
  now += 31000;
  fail = 0;
  assert.equal((await fetchProfile('110000008', 'gs')).servName, 'MicroGG');
  assert.equal(mirror, 8);
});
test('星铁拒绝重复遗器、冲突及无效词条、越界等级和残缺光锥', async t => {
  const piece = { type: 1, rarity: 5, level: 15, main_affix: { field: 'hp', value: 700 } };
  const valid = { id: 1102, level: 80, relics: [piece] };
  let ch = valid;
  t.mock.method(globalThis, 'fetch', async () => Response.json({ player: {}, characters: [ch] }));
  const read = () => fetchProfile('830000021', 'sr');
  for (const bad of [
    { level: 81 },
    { attributes: [{ field: 'hp', value: 'bad' }] },
    { light_cone: {} },
    { relics: [piece, piece] },
    { relics: [{ ...piece, main_affix: null }] },
    { relics: [{ ...piece, sub_affix: [{ field: 'hp', value: 1 }] }] }
  ]) {
    ch = { ...valid, ...bad };
    assert.equal(await read(), null);
  }
  ch = valid;
  assert.equal((await read()).avatars.length, 1);
});
test('原神不以损坏的武器、圣遗物、异常数值更新缓存', async t => {
  let patch = {};
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ...gs, avatarInfoList: [{ ...gs.avatarInfoList[0], ...patch }] }));
  for (const bad of [
    { fightPropMap: { 20: 'xxx' } },
    { equipList: [{ flat: { itemType: 'ITEM_WEAPON' } }] },
    { equipList: [{ flat: { itemType: 'ITEM_RELIQUARY' } }] }
  ]) {
    patch = bad;
    assert.equal(await fetchProfile('800000040', 'gs'), null);
  }
});

test('更新跳过默认缓存，并发合并，冷却明确提示，失败不返回历史数据', async t => {
  const { loadPublic } = await import('../lib/model/miao/profileCache.js');
  let now = Date.now(),
    calls = 0,
    wait = 0;
  t.mock.method(Date, 'now', () => now);
  const read = async () => {
    calls++;
    if (calls > 2) throw Error('source-outage');
    return { avatars: [{ level: 80 + calls }], ttl: calls === 2 ? 30 : undefined };
  };
  const run = refresh =>
    loadPublic('100000333', 'gs', undefined, undefined, 'https://refresh.test', read, {
      owner: 'A',
      view: true,
      refresh,
      onCooldown: n => {
        wait = n;
      }
    });
  await run(false);
  assert.equal((await run(false)).cached, true);
  const batch = await Promise.all([run(true), run(true)]);
  assert.equal(calls, 2);
  assert.ok(batch.every(r => r.avatars[0].level === 82 && !r.cached));
  now += 1001;
  assert.equal(await run(true), null);
  assert.equal(wait, 29);
  assert.equal(calls, 2);
  now += 30000;
  assert.equal(await run(true), null);
  assert.equal(calls, 3);
  assert.equal((await run(false)).stale, true);
});
