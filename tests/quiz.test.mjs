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
    eval: async (script, n, k, ...args) => {
      if (n === 2) {
        const [cursor, raw, want, max, initial] = args;
        if (data.get(k) !== raw) return 0;
        const prev = data.get(cursor) || initial;
        if (want > prev + 1) return -1;
        const step = Math.min(max, want || prev + 1);
        data.set(cursor, Math.max(prev, step));
        return step;
      }
      const expected = args[n - 1];
      return data.get(k) === expected ? Number(data.delete(k)) : 0;
    }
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
  const miss = await quiz(bob, '/星铁答题 ' + 'ABCD'[(pos + 1) % 4]);
  assert.match(miss.feedback, /没猜对/);
  assert.equal(miss.hints.length, 1);
  assert.equal(miss.answer, undefined);
  const cmd = '/星铁答题 ' + 'ABCD'[pos] + ' @' + a.id;
  const win = await Promise.all([quiz(event, cmd), quiz(bob, cmd)]);
  assert.equal(win.filter(x => x.answer === answer).length, 1);
  assert.equal(store.has(key), false);
  await quiz(event, '/星铁技能猜角色');
  assert.match(await quiz(event, cmd), /已更换/);
  assert.ok(store.has(key));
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

test('北京时间周一、月初和跨年重置，闰月覆盖最后一天', async () => {
  const { quizPeriods } = await import('../lib/model/miao/quizRank.js');
  const midnight = Date.parse('2024-01-01T00:00:00+08:00');
  assert.ok(quizPeriods(midnight - 1).every(p => p.expires * 1000 === midnight));
  assert.ok(quizPeriods(midnight).every(p => p.date === '2024-01-01'));
  assert.equal(quizPeriods(Date.parse('2024-02-23'))[2].range, '2024-02-01 至 2024-02-29');
});

test('题库筛选四个选项，按题号逐层给提示，重复按钮不前进，换题拒绝旧提示', async t => {
  const store = redis(t);
  assert.match(await quiz(event, '/原神猜角色 胡桃'), /不足/);
  assert.equal(typeof (await quiz(event, '/原神猜角色 不存在标签')), 'string');
  assert.equal(store.size, 0);
  const { characterTable } = await import('../lib/model/miao/library.js');
  for (const [game, prefix, mode, tag] of [
    ['gs', '/原神', '命座猜角色困难', '火'],
    ['sr', '/星铁', '技能猜角色', '量子']
  ]) {
    const q = await quiz(event, prefix + mode + ' ' + tag);
    assert.equal(q.filter, tag);
    assert.equal(q.options.length, 4);
    const allowed = characterTable(game)
      .filter(x => x.tags[0] === tag)
      .map(x => x.name);
    assert.ok(q.options.every(x => allowed.includes(x)));
    const first = prefix + '猜角色提示1 @' + q.id;
    const key = quizKey(event, game);
    const saved = store.get(key);
    const round = JSON.parse(saved);
    assert.match(await quiz(event, prefix + '猜角色提示3'), /顺序/);
    const hint = await quiz(bob, first);
    assert.equal(hint.hints.length, 1);
    assert.ok(hint.totalHints >= 2 && hint.totalHints <= 3);
    assert.deepEqual((await quiz(event, first)).hints, hint.hints);
    const result = await quiz(bob, prefix + '猜角色提示');
    assert.equal(result.hints.length, 2);
    assert.equal(result.answer, undefined);
    for (const line of round.hints) {
      assert.ok(!line.includes(round.solution));
      if (line.startsWith('排除')) assert.notEqual(q.options['ABCD'.indexOf(line.at(-1))], round.solution);
    }
    assert.equal(store.get(key), saved);
    await quiz(event, prefix + '看答案');
    await quiz(event, prefix + '猜角色');
    assert.match(await quiz(bob, first), /更换/);
  }
});

test('错答对比仅展示仍有多个候选的维度', async () => {
  const { wrongFeedback } = await import('../lib/model/miao/quiz.js');
  const roster = ['胡桃', '香菱', '刻晴', '甘雨'];
  assert.match(wrongFeedback('gs', roster, '香菱', '刻晴'), /元素/);
  assert.equal(wrongFeedback('gs', roster, '刻晴', '甘雨'), undefined);
  assert.equal(wrongFeedback('gs', roster, '甘雨', '未知'), undefined);
});

test('每条生日及中日配线索都能通过图鉴精确反查唯一答案，排除占位、多人歧义和无效日期', async () => {
  const { libraryQuery, validBirthday, actors } = await import('../lib/model/miao/library.js');
  assert.deepEqual(actors('甲&乙/丙、——'), ['甲', '乙', '丙']);
  for (const invalid of ['0-0', '2-30', '4-31', '13-2', '—']) assert.equal(validBirthday(invalid), '');
  assert.equal(validBirthday('02-29'), '2-29');
  for (const game of ['gs', 'sr']) {
    const prefix = game === 'gs' ? '/原神' : '/星铁';
    for (const kind of ['cn', 'jp', 'birthday']) {
      const all = questions(game, kind);
      if (kind === 'birthday' && game === 'sr') {
        assert.equal(all.length, 0);
        continue;
      }
      assert.ok(all.length > 50);
      for (const { solution, clue } of all) {
        const cmd =
          prefix + (kind === 'birthday' ? '生日查询 ' + clue.replace('-', '月') + '日' : (kind === 'cn' ? '声优查询 中配 ' : '声优查询 日配 ') + clue);
        const data = libraryQuery(cmd);
        assert.equal(data.total, 1, cmd);
        assert.equal(data.items[0].role.name, solution);
      }
    }
  }
});
test('资料题遵守游戏边界，题面和提示不携带答案链接，结算支持同题型再来一题', async t => {
  const store = redis(t);
  assert.match(await quiz(event, '/星铁生日猜角色'), /暂无生日/);
  assert.equal(store.size, 0);
  const { libraryQuery } = await import('../lib/model/miao/library.js');
  for (const [prefix, mode] of [
    ['原神', '生日'],
    ['原神', '中配'],
    ['星铁', '日配'],
    ['星铁', '资料']
  ]) {
    const cmd = '/' + prefix + mode + '猜角色困难';
    const q = await quiz(event, cmd);
    const round = JSON.parse(store.get(quizKey(event, prefix === '原神' ? 'gs' : 'sr')));
    assert.equal(q.lookup, undefined);
    assert.equal(q.answer, undefined);
    assert.ok(!round.hints.some(x => x.includes(q.topic + ' · ')));
    assert.equal((await quiz(bob, '/' + prefix + '猜角色提示')).lookup, undefined);
    const result = await quiz(bob, '/' + prefix + '答题 ' + 'ABCD'[q.options.indexOf(round.solution)] + ' @' + q.id);
    assert.equal(result.mode, mode + '猜角色困难');
    assert.equal(libraryQuery('/' + prefix + result.lookup).items[0].role.name, round.solution);
    assert.match(result.hint, /本题 \+2 分/);
  }
});

test('简单题初始两条线索，答错保留进度，主动提示再前进，结算只显示资料', async t => {
  const store = redis(t);
  const q = await quiz(event, '/原神天赋猜角色简单');
  assert.equal(q.hints.length, 2);
  const raw = JSON.parse(store.get(quizKey(event, 'gs')));
  const wrong = q.options.findIndex(x => x !== raw.solution);
  assert.deepEqual((await quiz(bob, '/原神答题 ' + 'ABCD'[wrong])).hints, q.hints);
  const next = await quiz(bob, '/原神猜角色提示');
  assert.equal(next.hints.length, q.totalHints);
  const end = await quiz(bob, '/原神答题 ' + 'ABCD'[q.options.indexOf(raw.solution)]);
  assert.equal(end.hints, undefined);
  assert.match(end.hint, /本题 \+1 分/);
});

test('料理题档位、筛选、六选一会话隔离与过期按钮', async t => {
  const store = redis(t);
  const key = quizKey(event, 'gs');
  const all = questions('gs', 'dish');
  assert.ok(all.length >= 100);
  assert.equal(all.find(q => q.solution === '胡桃').clue, '幽幽大行军');
  assert.ok(all.every(q => !q.clue.includes(q.solution)));
  assert.equal(questions('sr', 'dish').length, 0);
  for (const [mode, num] of [
    ['简单', 2],
    ['', 1],
    ['普通', 1],
    ['困难', 0]
  ]) {
    const view = await quiz(event, '/原神料理猜角色' + mode + ' 火');
    assert.equal(view.hints?.length ?? 0, num);
    assert.ok(view.dish);
    assert.match(await quiz(bob, '/原神答题 E'), /A 至 D/);
    const done = await quiz(event, '/原神看答案');
    assert.match(done.hint, /基础料理/);
  }
  assert.match(await quiz(event, '/星铁多语言猜角色'), /原神/);
  const v = await quiz(event, '/原神多语言猜角色');
  const raw = JSON.parse(store.get(key));
  assert.equal(v.options.length, 6);
  assert.match(await quiz(bob, '/原神猜角色提示'), /不提供提示/);
  const i = raw.options.indexOf(raw.solution);
  [raw.options[5], raw.options[i]] = [raw.options[i], raw.options[5]];
  store.set(key, JSON.stringify(raw));
  assert.equal((await quiz(bob, '/原神答题 f @' + v.id)).status, '答对了');
  await quiz(event, '/原神料理猜角色');
  assert.match(await quiz(event, '/原神答题 F @' + v.id), /已更换/);
});
test('多语言选项属于六名不同角色，料理只取符合题名的官方图片', async () => {
  const { specialRoles, foodUrl, modernFoodUrl } = await import('../lib/model/miao/quizSpecial.js');
  for (let i = 0; i < 150; i++) {
    const q = question('gs', '多语言猜角色');
    const hits = q.options.map(name => [...specialRoles.values()].filter(r => r.names.includes(name)));
    assert.ok(hits.every(rows => rows.length === 1));
    assert.equal(new Set(hits.map(rows => rows[0])).size, 6);
    assert.equal(hits[q.options.indexOf(q.solution)][0].names[0], q.portrait);
  }
  const img = (name, image) => '<div data-data="' + encodeURIComponent(JSON.stringify([{ tmplKey: 'food', data: { name, image } }])) + '">';
  const url = 'https://uploadstatic.mihoyo.com/test.png';
  const html = img('素鲍鱼', url) + img('幽幽大行军', 'https://example.org/1');
  const modules = [
    {
      components: ['多彩之森', '金牌健康餐'].map(name => ({
        component_id: 'material_base_info',
        data: JSON.stringify({ name, img: url + encodeURIComponent(name) })
      }))
    }
  ];
  assert.equal(modernFoodUrl(modules, '金牌健康餐'), url + encodeURIComponent('金牌健康餐'));
  assert.equal(modernFoodUrl(modules, '无匹配'), '');
  assert.equal(foodUrl(html, '幽幽大行军'), '');
  assert.equal(foodUrl(html + img('幽幽大行军', url), '幽幽大行军'), url);
});
test('语音题复用会话与结算，官方白名单、语言筛选与无音频回退',async t=>{
 const store=redis(t);
 const key=quizKey(event,'sr');
 const link='https://uploadstatic.mihoyo.com/sr-wiki/2025/clip.mp3';
 const source=async()=>({rows:[{title:'闲聊',links:{日:link,中:'https://example.org/a.mp3'}}]});
 assert.match(await quiz(event,'/星铁猜语音',source),/没有可试听/);
 assert.equal(store.has(key),false);
 const q=await quiz(event,'/星铁日猜语音',source);
 assert.equal(q.audio,link);
 assert.equal(q.options.length,4);
 assert.equal(q.answer,undefined);
 assert.equal((await quiz(bob,'/星铁猜角色')).audio,link);
 const answer=JSON.parse(store.get(key)).solution;
 const result=await quiz(bob,'/星铁答题 '+'ABCD'[q.options.indexOf(answer)]+' @'+q.id);
 assert.equal(result.answer,answer);
 assert.equal(result.lookup,answer+'语音列表');
});
