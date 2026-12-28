import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { existsSync } from 'node:fs';
import Redis from 'ioredis';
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
