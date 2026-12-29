import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCollection, guides, matchesAgent, guidePreferences } from '../lib/model/miao/communityGuide.js';

const pic = (n, height) => ({ url: 'https://upload-bbs.miyoushe.com/upload/' + n + '.png', width: 900, height, format: 'png' });
const post = (id, created_at) => ({
  post: { post_id: String(id), created_at, subject: '【1.1攻略征集】「艾莲」养成' },
  user: { nickname: '示例作者' },
  image_list: [pic(1, 400), pic(2, 1400), pic(3, 8800), { ...pic(4, 9300), url: 'https://example.org/other.png' }]
});
test('保留署名、最新帖子和分段图，不使用站外图片', () => {
  const p = parseCollection([post(1, 123), post(2, 345)], 1);
  assert.equal(p[0].url, 'https://www.miyoushe.com/zzz/article/2');
  assert.equal(p[0].author, '示例作者');
  assert.equal(p[0].images.length, 3);
  assert.equal(p[0].images[0].height, 1400);
  assert.ok(matchesAgent(p[0].title, '艾莲·乔'));
  assert.equal(matchesAgent('零号·安比攻略', '安比'), false);
  assert.equal(matchesAgent('【三测版本】角色养成', '本'), false);
  assert.equal(matchesAgent('安比攻略', '「」'), false);
});
test('米游社合集独立缓存、单源故障与分页', async t => {
  const original = globalThis.fetch,
    old = process.env.MIAO_WIKI_DIR;
  const dir = await mkdtemp(join(tmpdir(), 'miao-guides-'));
  process.env.MIAO_WIKI_DIR = dir;
  t.after(async () => {
    globalThis.fetch = original;
    if (old) process.env.MIAO_WIKI_DIR = old;
    else delete process.env.MIAO_WIKI_DIR;
    await rm(dir, { recursive: true, force: true });
  });
  let calls = 0;
  globalThis.fetch = async url => {
    calls++;
    const u = new URL(url);
    assert.equal(u.hostname, 'bbs-api.mihoyo.com');
    if (u.searchParams.get('collection_id') === '2721968') throw Error('offline');
    return Response.json({ retcode: 0, data: { posts: [post(1, 123), post(2, 456)] } });
  };
  const all = await guides('艾莲', 0, false, 2, 4);
  assert.equal(all.total, 6);
  assert.deepEqual(all.missing, [3]);
  assert.equal(all.rows.length, 2);
  assert.equal(all.pages, 2);
  const single = await guides('艾莲', 1, false, 88);
  assert.equal(single.page, 3);
  assert.equal(calls, 7);
  assert.match(single.original, /3.png$/);
  assert.match(single.preview.icon, /resize,w_/);
});
test('默认来源与每页数量仅限主人设置，按平台和机器人隔离', async t => {
  const orig = globalThis.ioRedis,
    store = {};
  t.after(() => (globalThis.ioRedis = orig));
  globalThis.ioRedis = {
    hset: async (k, f, v) => {
      (store[k] ??= {})[f] = String(v);
    },
    hgetall: async k => store[k] ?? {}
  };
  assert.match(await guidePreferences('qq', 'b', '默认攻略', 'all', false), /主人/);
  await guidePreferences('qq', 'b', '默认攻略', 'all', true);
  await guidePreferences('qq', 'b', '所有攻略显示个数', '2', true);
  await guidePreferences('qq', 'b', '默认攻略', '4', true, 'gs');
  assert.deepEqual(await guidePreferences('qq', 'b', undefined, undefined, false, 'gs'), { source: 4, limit: 7 });
  assert.deepEqual(await guidePreferences('qq', 'b'), { source: 0, limit: 2 });
  assert.deepEqual(await guidePreferences('qq', 'c'), { source: 1, limit: 7 });
  assert.match(await guidePreferences('qq', 'b', '所有攻略显示个数', '0', true), /1 至 7/);
});

import { rolePosts, gsRole, roleMatches } from '../lib/model/miao/gsGuide.js';
test('跨区帖过滤，折叠攻略图按编号关联，不把相邻角色的图当作目标', () => {
  assert.equal(gsRole('心海').name, '珊瑚宫心海');
  assert.equal(roleMatches('天空之翼', '空'), false);
  const fold = (name, id) => ({ insert: { fold: { title: '【称号——' + name + '】', content: JSON.stringify([{ insert: { image: id } }]) } } });
  const x = {
    post: { game_id: 2, subject: '多角色', structured_content: JSON.stringify([fold('胡桃', '3'), fold('夜兰', '1')]) },
    image_list: [{ image_id: '1' }, { image_id: '3' }]
  };
  const posts = rolePosts([x, { post: { game_id: 6, subject: '胡桃' } }], 4);
  assert.equal(posts.length, 2);
  assert.deepEqual(posts[0].image_list, [{ image_id: '3' }]);
  assert.equal(rolePosts([{ post: { game_id: 6 } }], 3).length, 0);
});
