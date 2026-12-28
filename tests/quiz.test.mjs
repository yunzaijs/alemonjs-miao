import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, question, quizKey, quiz } from '../lib/model/miao/quiz.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const event = { Platform: 'qq-bot', BotId: 'one', Target: { scope: 'group', targetId: 'room' }, UserId: 'alice', name: 'message.create' };
const bob = { ...event, UserId: 'bob' };
function redis(t) {
  const prev = globalThis.ioRedis;
  const data = new Map();
  globalThis.ioRedis = {
    get: async k => data.get(k) ?? null,
    set: async (k, v, ex, sec, nx) => {
      assert.deepEqual([ex, sec, nx], ['EX', 180, 'NX']);
      if (data.has(k)) return null;
      data.set(k, v);
      return 'OK';
    },
    eval: async (script, n, k, expected) => (data.get(k) === expected ? Number(data.delete(k)) : 0)
  };
  t.after(() => {
    globalThis.ioRedis = prev;
  });
  return data;
}
test('角色资料出题按类别去重，不直接泄露答案，四选一只有一个正确选项', () => {
  for (const game of ['gs', 'sr'])
    for (const kind of ['skills', 'constellations']) {
      const all = questions(game, kind);
      assert.ok(all.length > 100);
      assert.equal(new Set(all.map(x => x.clue)).size, all.length);
      assert.ok(all.every(x => !x.clue.includes(x.solution)));
      const q = question(game, kind === 'skills' ? '技能猜角色困难' : '命座猜角色');
      assert.equal(q.kind, kind);
      assert.equal(new Set(q.options).size, 4);
      assert.equal(q.options.filter(x => x === q.solution).length, 1);
    }
  for (const msg of ['A', '我猜七七', '/提示', '/答案', '/结束', '/米哈游猜角色']) assert.equal(miaoRouteRules.quiz.test(msg), false);
});
test('按平台、机器人、游戏和会话隔离；同群并发作答只能结算一次，过期按钮不能影响新题', async t => {
  const store = redis(t);
  const key = quizKey(event, 'sr');
  assert.equal(key, quizKey(bob, 'sr'));
  for (const extra of [{ Platform: 'other' }, { BotId: 'other' }, { IsPrivate: true }, { Target: { scope: 'group', targetId: 'other' } }])
    assert.notEqual(key, quizKey({ ...event, ...extra }, 'sr'));
  assert.notEqual(quizKey(bob, 'gs'), key);
  const [a, b] = await Promise.all([quiz(event, '/星铁猜角色'), quiz(bob, '/星铁星魂猜角色')]);
  assert.equal(a.id, b.id);
  assert.equal(a.answer, undefined);
  assert.equal(a.hint, undefined);
  assert.ok((await quiz(bob, '/星铁猜角色提示')).hint);
  assert.equal(typeof (await quiz(bob, '/星铁看答案')), 'string');
  const answer = JSON.parse(store.get(key)).solution;
  const pos = a.options.indexOf(answer);
  assert.match(await quiz(bob, '/星铁答题 ' + 'ABCD'[(pos + 1) % 4]), /没猜对/);
  const cmd = '/星铁答题 ' + 'ABCD'[pos] + ' @' + a.id;
  const win = await Promise.all([quiz(event, cmd), quiz(bob, cmd)]);
  assert.equal(win.filter(x => x.answer === answer).length, 1);
  assert.equal(store.size, 0);
  await quiz(event, '/星铁技能猜角色');
  assert.match(await quiz(event, cmd), /已更换/);
  assert.equal(store.size, 1);
  assert.ok((await quiz(event, '/星铁结束猜角色')).answer);
});
test('私聊互相隔离，无人作答时到期失效', async t => {
  redis(t);
  const e = { ...event, name: 'private.message.create', IsPrivate: true };
  await quiz(e, '/原神猜角色');
  assert.match(await quiz({ ...e, UserId: 'bob' }, '/原神看答案'), /没有进行/);
  const later = Date.now() + 181000;
  t.mock.method(Date, 'now', () => later);
  assert.match(await quiz(e, '/原神看答案'), /已结束/);
});
