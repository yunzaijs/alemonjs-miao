import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { existsSync } from 'node:fs';
import Redis from 'ioredis';
import { zzzBoard, resetZzzRank } from '../lib/model/miao/zzzRank.js';
import { refreshBoard, editRank, getRankList, resetRank, setRankConfig } from '../lib/model/miao/profileRank.js';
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
  await t.test('确认会话隔离身份、会话和目标，60 秒过期且并发仅消费一次', async () => {
    const { issueConfirmation, consumeConfirmation } = await import('../lib/model/miao/confirmation.js');
    const e = { Platform: 'qq', BotId: 'b', UserId: 'u', ChannelId: 'c', name: 'message.create' };
    for (const purpose of ['backup:sr', 'cover']) {
      const code = await issueConfirmation(e, purpose, 'version', purpose === 'cover' ? 8 : 6);
      const consume = (who = e, target = purpose) => consumeConfirmation(who, target, code);
      for (const k of Object.keys(e)) assert.equal(await consume({ ...e, [k]: k === 'name' ? 'private.message.create' : 'other' }), null);
      assert.equal(await consume(e, 'other'), null);
      assert.deepEqual((await Promise.all([consume(), consume()])).filter(Boolean), ['version']);
      const old = await issueConfirmation(e, purpose, 'old');
      const [key] = await redis.keys('data:alemonjs-miao:confirm:*' + old + '*');
      assert.ok([59, 60].includes(await redis.ttl(key)));
      await redis.pexpire(key, 1);
      await wait(10);
      assert.equal(await consumeConfirmation(e, purpose, old), null);
    }
  });
  await t.test('角色图审批绑定具体投稿，未审核不得公开，撤回校验所有者', async () => {
    const { readArt, reviewArt } = await import('../lib/model/miao/gallery.js');
    const item = { id: '1234567890ab', owner: 'writer', bytes: 'test', type: 'png' };
    await redis.set('pic:pending', JSON.stringify(item));
    assert.equal(await readArt('pic'), undefined);
    assert.equal(await reviewArt('pic', '通过投稿', 'other', item.id, false), false);
    assert.equal(await reviewArt('pic', '通过投稿', 'admin', 'old', true), false);
    assert.equal(await reviewArt('pic', '通过投稿', 'admin', item.id, true), true);
    assert.deepEqual(await readArt('pic'), item);
    assert.equal(await readArt('pic', true), undefined);
    assert.equal(await reviewArt('pic', '撤回投稿', 'other', item.id, false), false);
    assert.equal(await reviewArt('pic', '撤回投稿', 'writer', item.id, false), true);
    assert.equal(await readArt('pic'), undefined);
  });
  await t.test('探索榜按群、用户、游戏指标隔离，查榜与撤回不查私人数据', async () => {
    const { exploreBoard, resetExploreRank } = await import('../lib/model/miao/exploreRank.js');
    const actor = { Platform: 'qq', BotId: 'bot', GuildId: 'exploration', UserId: 'one' };
    const other = { ...actor, UserId: 'two' };
    const submit = (e, uid, score) => exploreBoard(e, 'gsChest', '提交排名', async (user, mode) => ({ uid, mode, score }));
    const view = (e = actor, mode = 'gsChest') => exploreBoard(e, mode, '排名', () => assert.fail('查榜不读账号'));
    assert.equal((await submit(actor, '100000001', 123)).mine.label, '123');
    assert.match(await submit(other, '100000001', 456), /其他用户/);
    const tied = await submit(other, '100000002', 123);
    assert.deepEqual(
      tied.rows.map(x => x.rank),
      [1, 1]
    );
    assert.doesNotMatch(JSON.stringify(tied), /100000001|100000002/);
    assert.equal((await view(actor, 'gsAchievement')).total, 0);
    assert.equal((await view({ ...actor, GuildId: 'other' })).total, 0);
    assert.equal((await submit(actor, '100000003', 42)).mine.rank, 2);
    assert.match(await exploreBoard(actor, 'gsChest', '退出排名', () => assert.fail('撤回不读账号')), /撤回/);
    assert.equal((await view()).total, 1);
    assert.equal(await resetExploreRank(actor), 1);
    assert.equal((await view()).total, 0);
  });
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
  const rerun = async uid => {
    const a = submission(uid).avatar;
    a.stats[0].value = '55%';
    return a;
  };
  assert.equal((await refreshBoard(group, id, 1, rerun)).updated, 1);
  assert.equal((await board())[0].score, 219.7);
  assert.equal(
    (
      await refreshBoard(group, id, 1, async u => {
        await editRank(group, owner, id);
        return rerun(u);
      })
    ).updated,
    0
  );
  assert.deepEqual(await board(), []);
  assert.equal(await editRank(group, owner, id, submission(uid)), 'saved');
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
