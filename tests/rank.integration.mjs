import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { existsSync } from 'node:fs';
import Redis from 'ioredis';
import { zzzBoard, resetZzzRank } from '../lib/model/miao/zzzRank.js';
import { editRank, getRankList, resetRank, setRankConfig } from '../lib/model/miao/profileRank.js';
test('真实 Redis 群榜提交、切换 UID、关闭和撤回', async t => {
  const dir = await mkdtemp('/tmp/miao-rank-');
  const socket = dir + '/redis.sock';
  const child = spawn(
    process.env.REDIS_SERVER || 'redis-server',
    ['--port', '0', '--unixsocket', socket, '--unixsocketperm', '700', '--save', '', '--appendonly', 'no', '--dir', dir],
    { stdio: 'ignore' }
  );
  const previous = globalThis.ioRedis;
  const clients = [];
  t.after(async () => {
    globalThis.ioRedis = previous;
    for (const c of clients) c.disconnect();
    if (child.pid && child.exitCode === null && child.signalCode === null) {
      const exit = once(child, 'exit');
      child.kill('SIGTERM');
      await exit;
    }
    await rm(dir, { recursive: true, force: true });
  });
  await once(child, 'spawn');
  for (let i = 0; !existsSync(socket) && i < 100; i++) await wait(25);
  assert.ok(existsSync(socket));
  for (let i = 0; i < 2; i++) {
    const c = new Redis({ path: socket, retryStrategy: () => null });
    clients.push(c);
    await c.ping();
  }

  const redis = clients[0];
  globalThis.ioRedis = redis;
  await t.test('绝区零群榜隔离、并发提交、重置及撤回', async () => {
    const actor = { Platform: 'qq', BotId: 'bot', GuildId: 'zzz-room', UserId: 'one' };
    const different = { ...actor, UserId: 'two' };
    const now = Math.floor(Date.now() / 1000);
    const payload = { mode: 'assault', uid: '123456789', start: now - 100, end: now + 60, stars: 8, score: 1000 };
    const read = (u = actor) => zzzBoard(u, 'assault', '排名', () => assert.fail('查榜不可读账号'));
    const submit = (u, d) => zzzBoard(u, 'assault', '提交排名', async () => ({ ...payload, ...d }));
    const leave = () => zzzBoard(actor, 'assault', '退出排名', () => assert.fail('撤回不应读账号'));
    assert.equal((await submit(actor)).mine.rank, 1);
    assert.equal((await submit(actor, { score: 500 })).total, 1);
    assert.match(await submit(different), /其他用户/);
    assert.equal((await submit(actor, { uid: '123456780' })).total, 1);
    const two = await submit(different, { score: 2000, stars: 7 });
    assert.equal(two.mine.rank, 2);
    assert.equal((await submit(different)).mine.rank, 1);
    assert.equal((await read()).rows[1].rank, 1);
    for (const key of ['Platform', 'BotId', 'GuildId']) assert.equal((await read({ ...actor, [key]: 'other' })).total, 0);
    assert.equal((await zzzBoard(actor, 'hard', '排名')).total, 0);
    assert.match(await submit(actor, { end: now + 80 }), /赛期/);
    assert.match(await submit(actor, { start: now - 80 }), /赛期/);
    assert.match(await submit(actor, { end: now - 1 }), /结束/);
    const [key] = await redis.keys('data:alemonjs-miao:zzz:*:assault');
    assert.ok((await redis.ttl(key)) > 0);
    assert.doesNotMatch(JSON.stringify(await redis.hgetall(key)), /12345678|one|two|cookie/i);
    const pending = Promise.withResolvers();
    const started = Promise.withResolvers();
    const saving = zzzBoard(actor, 'assault', '提交排名', () => {
      started.resolve();
      return pending.promise;
    });
    await started.promise;
    assert.match(await leave(), /已撤回/);
    pending.resolve(payload);
    assert.match(await saving, /取消/);
    assert.equal((await read()).total, 1);
    await setRankConfig(actor.GuildId, { status: 1 });
    assert.match(await read(), /关闭/);
    assert.match(await zzzBoard(different, 'assault', '退出排名'), /撤回/);
    await setRankConfig(actor.GuildId, { status: 0 });
    const race = await Promise.all([submit(actor), submit(different)]);
    assert.equal(race.filter(x => typeof x === 'string').length, 1);
    assert.equal(await resetZzzRank(actor), 1);
    assert.equal((await read()).total, 0);
    await submit(actor);
    await redis.pexpire(key, 5);
    await wait(25);
    assert.equal((await submit(different, { end: now + 80 })).total, 1);
  });
  const id = 10000046,
    group = 'room';
  const submission = uid => ({
    uid,
    avatar: {
      id,
      name: '胡桃',
      stats: [
        { key: 'cpct', value: '60%' },
        { key: 'cdmg', value: '164.7%' }
      ],
      artifacts: [{ pos: 1, rarity: 5, level: 20, subStats: [] }]
    }
  });
  const board = () => getRankList(group, 'crit', id, 15);
  const uid = '123456789';
  const results = await Promise.all(
    ['a', 'b'].map((owner, i) => {
      globalThis.ioRedis = clients[i];
      return editRank(group, owner, id, submission(uid));
    })
  );
  assert.deepEqual(results.slice().sort(), ['occupied', 'saved']);
  const [owner, other] = results[0] === 'saved' ? ['a', 'b'] : ['b', 'a'];
  assert.deepEqual(await board(), [{ rank: 1, uid, score: 224.7 }]);
  const incomplete = submission('123456780');
  incomplete.avatar.stats.pop();
  assert.equal(await editRank(group, owner, id, incomplete), 'invalid');
  assert.deepEqual(await board(), [{ rank: 1, uid, score: 224.7 }]);
  assert.equal(await editRank(group, other, id), 'absent');
  assert.equal(await editRank(group, owner, id, submission('123456780')), 'saved');
  assert.deepEqual(
    (await board()).map(e => e.uid),
    ['123456780']
  );
  assert.equal(await editRank('other', owner, id, submission(uid)), 'saved');
  await setRankConfig(group, { status: 1 });
  assert.equal(await editRank(group, owner, id, submission(uid)), 'closed');
  assert.equal(await editRank(group, owner, id), 'removed');
  assert.deepEqual(await board(), []);
  assert.deepEqual(await getRankList(group, 'mark', id, 15), []);
  assert.equal((await getRankList('other', 'mark', id, 15)).length, 1);
  await resetRank('other', null);
  assert.equal(await editRank('other', other, id, submission(uid)), 'saved');
});
