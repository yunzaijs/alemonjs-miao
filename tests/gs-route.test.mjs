import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
import { routeReport, estimateMatches } from '../lib/model/miao/gsRoute.js';
const parse = text => miaoRouteRules.gsRoute.exec(text)?.groups;
const image = (id, height = 550) => ({ url: 'https://upload-bbs.miyoushe.com/upload/' + id + '.png', width: 900, height, format: 'png' });
const post = (id, subject) => ({
  post: { post_id: String(id), subject, created_at: 1700000000 },
  user: { nickname: '作者' },
  image_list: [image(1, 383), image(2), image(3), { ...image(4), is_deleted: true }, { ...image(5), url: 'https://example.org/a.png' }]
});
test('采集与地图互斥，兼容角色材料和讨伐', () => {
  for (const text of ['/原神霓裳花在哪里', '/绝区零收集', '/ZZZ收集', '/星铁材料收集', '/米游社收集']) assert.equal(parse(text), undefined);
  assert.equal(parse('/原神胡桃突破材料收集').name, '胡桃');
  assert.equal(parse('/喵喵史莱姆讨伐').kind, '讨伐');
  assert.equal(parse('/清心采集路线 第3页').page, '3');
});
test('合集只选择已匹配的原帖，防止翻页错帖，图序、署名与独立缓存', async t => {
  const old = process.env.MIAO_WIKI_DIR,
    dir = await mkdtemp(join(tmpdir(), 'miao-route-'));
  process.env.MIAO_WIKI_DIR = dir;
  t.after(async () => {
    if (old) process.env.MIAO_WIKI_DIR = old;
    else delete process.env.MIAO_WIKI_DIR;
    await rm(dir, { recursive: true, force: true });
  });
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    calls++;
    const q = new URL(url).searchParams;
    assert.equal(q.get('gids'), '2');
    if (q.get('collection_id') === '2233747') throw Error('offline');
    return Response.json({ retcode: 0, data: { posts: [post(42, '清心收集路线（胡桃）'), post(43, '胡桃突破素材（霓裳花）收集攻略')] } });
  });
  const first = await routeReport(parse('/原神清心采集路线'), false);
  assert.equal(first.selected.url, 'https://www.miyoushe.com/ys/article/42');
  assert.equal(first.selected.author, '作者');
  assert.equal(first.total, 1);
  assert.equal(first.pages, 2);
  assert.equal(first.original, image(2).url);
  assert.equal(first.unavailable, 1);
  const next = await routeReport(parse('/原神清心采集 来源42 第5页'), false);
  assert.equal(next.original, image(3).url);
  assert.equal(calls, 6);
  assert.equal((await routeReport(parse('/原神清心采集 来源43'), false)).missing, true);
  const hero = await routeReport(parse('/原神胡桃养成材料收集'), false);
  assert.equal(hero.specialty, '霓裳花');
  assert.equal(hero.selected.url, 'https://www.miyoushe.com/ys/article/43');
});

test('深渊攻略指定作者只查本人，无匹配版本才搜索，翻页复用缓存', async t => {
  const old = process.env.MIAO_WIKI_DIR,
    dir = await mkdtemp(join(tmpdir(), 'miao-abyss-'));
  process.env.MIAO_WIKI_DIR = dir;
  t.after(async () => {
    if (old) process.env.MIAO_WIKI_DIR = old;
    else delete process.env.MIAO_WIKI_DIR;
    await rm(dir, { recursive: true, force: true });
  });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    const q = new URL(url).searchParams;
    calls.push(q.get('collection_id') ?? q.get('keyword'));
    const posts = q.has('keyword') ? [post(52, '【7.3深境螺旋】十二层站位'), post(53, '【7.30深渊】攻略')] : [post(51, '【3.8深渊攻略】')];
    return Response.json({ retcode: 0, data: { posts } });
  });
  const run = cmd => routeReport(miaoRouteRules.gsAbyssGuide.exec(cmd).groups, false);
  assert.equal((await run('/原神7.3深渊攻略1')).total, 0);
  assert.deepEqual(calls, ['347388']);
  assert.equal((await run('/3.8深渊攻略')).total, 1);
  assert.equal(calls.length, 4);
  assert.equal((await run('/7.3深渊攻略')).selected.source, 5);
  assert.equal((await run('/7.3深渊攻略 来源52 第2页')).original, image(3).url);
  assert.equal(calls[4], '7.3深境螺旋');
  assert.equal(calls.length, 5);
});

test('原石预估锁定版本与配图，不混入兑换码、个人账本或新版统计', () => {
  const parse = t => miaoRouteRules.gsEstimate.exec(t)?.groups;
  assert.equal(parse('/原神7.3原石预估 来源23 第2页').page, '2');
  assert.equal(parse('#7.3原石预期').version, '7.3');
  assert.ok(parse('/原石预估'));
  assert.ok(!parse('/原神札记'));
  const item = title => ({ title, url: title, images: [image(1)], time: 1 });
  const good = item('原神7.3版本原石统计！1.4万多原石');
  assert.deepEqual(
    estimateMatches([good, good, item('【7.3】7.4原石预估'), item('7.3原石统计？'), item('7.3原石兑换码汇总'), { ...item('7.3原石统计'), images: [] }], '7.3'),
    [good]
  );
});

test('星琼、菲林和水晶按游戏分区查询并排除视频、异区及旧版本', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'miao-resource-')),
    old = process.env.MIAO_WIKI_DIR;
  process.env.MIAO_WIKI_DIR = dir;
  t.after(async () => {
    if (old) process.env.MIAO_WIKI_DIR = old;
    else delete process.env.MIAO_WIKI_DIR;
    await rm(dir, { recursive: true, force: true });
  });
  t.mock.method(globalThis, 'fetch', async url => {
    const q = new URL(url).searchParams,
      game_id = Number(q.get('gids'));
    const title = '【3.3攻略征集】V3.4' + { 6: '星琼', 8: '菲林', 1: '水晶' }[game_id] + '资源统计';
    const posts = [game_id, 2, game_id].map((gid, i) => {
      const x = post(i + 55, title);
      Object.assign(x.post, { game_id: gid, view_type: i === 2 ? 5 : 1 });
      return x;
    });
    return Response.json({ retcode: 0, data: { posts } });
  });
  for (const [game, currency, alias, slug] of [
    ['sr', '星琼', '星铁', 'sr'],
    ['zzz', '菲林', 'zzz', 'zzz'],
    ['bh3', '水晶', '崩坏三', 'bh3']
  ]) {
    const rule = miaoRouteRules[game + 'Estimate'];
    assert.ok(rule.test('/' + alias + '盘点'));
    assert.ok(!rule.test('/原神' + currency + '预估'));
    const data = await routeReport(rule.exec('/3.4' + currency + '预估').groups, false, game);
    assert.equal(data.total, 1);
    assert.equal(data.selected.url, 'https://www.miyoushe.com/' + slug + '/article/55');
    assert.equal(estimateMatches(data.rows, '3.3', game).length, 0);
  }
});
