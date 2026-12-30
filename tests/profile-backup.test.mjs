import test from 'node:test';
import assert from 'node:assert/strict';
import { backup } from '../lib/model/miao/profileBackup.js';
test('面板摘要按账号隔离，比较、回退、并发保护与失效的确认按钮', async t => {
  const old = globalThis.ioRedis,
    db = new Map();
  globalThis.ioRedis = {
    setex: async (key, ttl, value) => {
      assert.equal(ttl, 60);
      db.set(key, value);
    },
    get: async k => db.get(k) ?? null,
    eval: async (script, n, key, prev, next) => {
      if (key.startsWith('data:alemonjs-miao:confirm:')) {
        const value = db.get(key);
        db.delete(key);
        return value;
      }
      assert.ok(script.includes('2592000'));
      if ((db.get(key) ?? '') !== prev) return 0;
      if (next) db.set(key, next);
      else db.delete(key);
      return 1;
    }
  };
  t.after(() => {
    globalThis.ioRedis = old;
  });
  const user = { Platform: 'qq-bot', UserId: 'test', BotId: 'bot' };
  let level = 80;
  const uid = async () => '100000001';
  const profile = async id => ({
    uid: id,
    signature: 'secret',
    updateTime: String(level),
    avatars: [{ id: 1, name: '胡桃', level, cons: 1, rarity: 5, combat: { atk: 1500, cpct: 0.61, cdmg: 1.7 }, icon: 'data:image/ignored' }]
  });
  const run = (op, who = user, get = uid, load = profile) => backup(who, 'gs', op, get, 1, load);
  assert.equal((await run('备份面板')).total, 1);
  assert.doesNotMatch([...db.values()][0], /secret|image/);
  for (const key of Object.keys(user)) assert.match(await run('面板备份', { ...user, [key]: 'other' }), /没有备份/);
  assert.match(await run('备份面板', user, uid, async () => null), /已保留/);
  const { confirmation } = await run('删除面板备份');
  level = 90;
  assert.deepEqual((await run('面板变化')).rows[0].changes, [['等级', '80', '90']]);
  assert.equal((await run('面板备份')).at, '80');
  const results = await Promise.all([run('备份面板'), run('备份面板')]);
  assert.equal(results.filter(x => x.at === '90').length, 1);
  assert.match(await run('确认删除面板备份 ' + confirmation), /已变更/);
  for (const [action, field] of [
    ['恢复面板', 'restore'],
    ['删除面板备份', 'confirmation']
  ]) {
    const code = (await run(action))[field];
    assert.match(await run('取消备份操作 ' + code), /已取消/);
    assert.match(await run('确认' + action + ' ' + code), /失效/);
    assert.equal((await run('面板备份')).at, '90');
  }
  const request = await run('恢复面板');
  assert.equal((await run('面板备份')).at, '90');
  assert.equal((await run('确认恢复面板 ' + request.restore)).at, '80');
  assert.match(await run('确认恢复面板 ' + request.restore), /变更/);
  let flip = false;
  assert.match(await run('备份面板', user, async () => (flip ? '100000002' : ((flip = true), '100000001'))), /已切换/);
  assert.match(await run('确认删除面板备份 ' + (await run('删除面板备份')).confirmation), /已删除/);
  assert.equal(db.size, 0);
});
