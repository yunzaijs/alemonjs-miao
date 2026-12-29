import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchEnkaGS } from '../lib/model/miao/enka.js';

const uid = '100000001';
const profile = { playerInfo: { nickname: '旅行者' }, avatarInfoList: [{ avatarId: 10000046, propMap: { 4001: { val: '90' } } }] };

test('国服镜像异常或无详情时查询同一 UID 的主站展示柜', async t => {
  for (const mirror of [
    () => Response.json({ retcode: -1 }, { status: 424 }),
    () => {
      throw new Error('timeout');
    },
    () => new Response('not json'),
    () => Response.json({ ...profile, retcode: 4 }),
    () => Response.json({ playerInfo: {}, avatarInfoList: [{ avatarId: 10000046 }] }),
    () => Response.json({ playerInfo: {} }),
    () => Response.json({ ...profile, uid: '100000002' }),
    () => Response.json({ playerInfo: {}, avatarInfoList: [{}] })
  ]) {
    const calls = [];
    const mock = t.mock.method(globalThis, 'fetch', async url => {
      calls.push(url);
      return calls.length === 1 ? mirror() : Response.json({ ...profile, uid });
    });
    const result = await fetchEnkaGS(uid);
    mock.mock.restore();
    assert.deepEqual(calls, ['https://profile.microgg.cn/api/uid/' + uid, 'https://enka.network/api/uid/' + uid]);
    assert.equal(result.avatars[0].id, 10000046);
  }
});

test('镜像有详情时不重复查询，国际服直接使用主站', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    return Response.json(profile);
  });
  for (const id of [uid, '800000001']) assert.equal((await fetchEnkaGS(id)).avatars.length, 1);
  assert.deepEqual(calls, ['https://profile.microgg.cn/api/uid/' + uid, 'https://enka.network/api/uid/800000001']);
});

test('展示柜确实没有返回角色和接口故障分别处理', async t => {
  let failed = false;
  t.mock.method(globalThis, 'fetch', async () => (failed ? new Response(null, { status: 503 }) : Response.json({ playerInfo: {}, avatarInfoList: [] })));
  assert.deepEqual((await fetchEnkaGS(uid)).avatars, []);
  failed = true;
  assert.equal(await fetchEnkaGS(uid), null);
});

test('国服镜像返回 424 时保留指定 UID，主站的 12 名角色均有真实等级', async t => {
  const id = '200000001';
  const calls = [];
  const avatarInfoList = Array.from({ length: 12 }, (_, i) => ({ ...profile.avatarInfoList[0], avatarId: 10000041 + i }));

  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    return calls.length === 1 ? Response.json({ retcode: 4 }, { status: 424 }) : Response.json({ ...profile, uid: id, avatarInfoList });
  });
  const result = await fetchEnkaGS(id);
  assert.deepEqual(calls, ['https://profile.microgg.cn/api/uid/' + id, 'https://enka.network/api/uid/' + id]);
  assert.equal(result.uid, id);
  assert.equal(result.avatars.length, 12);
  assert.ok(result.avatars.every(a => a.level === 90));
});

test('9 位 18 为国服，10 位 18 为亚服；合并并发查询且隔离可变字段', async t => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    urls.push(url);
    return Response.json(profile);
  });
  const [a, b] = await Promise.all([fetchEnkaGS('180000001'), fetchEnkaGS('180000001')]);
  a.avatars[0].level = 1;
  assert.equal(b.avatars[0].level, 90);
  await fetchEnkaGS('1800000001');
  await fetchEnkaGS('180000001');
  assert.deepEqual(urls, [
    'https://profile.microgg.cn/api/uid/180000001',
    'https://enka.network/api/uid/1800000001',
    'https://profile.microgg.cn/api/uid/180000001'
  ]);
});
test('自定义服务只接收公开 UID，错号回退，禁止含凭据 URL', async t => {
  const { fetchMihomoSR } = await import('../lib/model/miao/enka.js');
  const urls = [];
  const original = process.env.MIAO_SR_PROFILE_URL;
  t.after(() => {
    if (original === undefined) delete process.env.MIAO_SR_PROFILE_URL;
    else process.env.MIAO_SR_PROFILE_URL = original;
  });
  process.env.MIAO_SR_PROFILE_URL = 'https://fixture.invalid/sr_info/';
  t.mock.method(globalThis, 'fetch', async (url, o) => {
    urls.push(url);
    assert.deepEqual(Object.keys(o.headers), ['User-Agent']);
    return Response.json({ player: { uid: url.includes('fixture') ? '100000002' : uid }, characters: [{ id: '1102', level: 80 }] });
  });
  assert.equal((await fetchMihomoSR(uid)).avatars.length, 1);
  process.env.MIAO_SR_PROFILE_URL = 'https://secret@fixture.invalid';
  await fetchMihomoSR(uid);
  assert.deepEqual(urls, ['https://fixture.invalid/sr_info/' + uid + '?lang=cn', ...Array(2).fill('https://api.mihomo.me/sr_info/' + uid + '?lang=cn')]);
});
