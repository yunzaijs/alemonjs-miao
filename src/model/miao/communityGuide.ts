import { gsSources, roleSource } from './gsGuide';
import { key, agentName } from './zzzNames';
import { getIoRedis } from '@alemonjs/db';
import { type Entry, parsePosts, loadCollection, postImage, ttl } from './postCollection';

export const collections = [
  ['新艾利都快讯', 2712859],
  ['清茶沐沐Kiyotya', 2727116],
  ['小橙子阿', 2721968],
  ['猫冬', 2724610],
  ['月光中心', 2722266],
  ['苦雪的清心花凉糕Suki', 2723586],
  ['HoYo青枫', 2716049]
] as const;

export function parseCollection(posts: Entry[], source: number) {
  return parsePosts(posts, source, 'zzz', collections[source - 1][0]);
}
function load(source: number, refresh: boolean) {
  return loadCollection(source, refresh, 'zzz', collections[source - 1]);
}
export function matchesAgent(title: string, input: string) {
  const name = agentName(input);

  if (!name || typeof name !== 'string') {
    return false;
  }
  const subject = key(title.replace(/【[^】]*(版本|攻略征集|创作体验服)[^】]*】/g, ''));

  if (name === '安比' && /零号安比|银心锡兵安比|白安比/.test(subject)) {
    return false;
  }
  if (name === '本') {
    return /本比格|[「·】]本[」丨角色养成攻略]/.test(title);
  }

  return subject.includes(name);
}
export async function guidePreferences(platform: string, bot: string, setting?: string, raw?: string, master = false, game: 'gs' | 'zzz' = 'zzz') {
  const sources = game === 'gs' ? gsSources : collections;
  const key = 'data:alemonjs-miao:' + game + ':guides:' + JSON.stringify([platform, bot]);

  if (setting) {
    if (!master || !bot || !platform) {
      return '仅机器人主人可设置攻略来源。';
    }
    const value = raw?.toLowerCase() === 'all' ? 0 : Number(raw);
    const limit = setting === '所有攻略显示个数';

    if (!Number.isInteger(value) || value < (limit ? 1 : 0) || value > sources.length) {
      return limit ? '每页可展示 1 至 7 个来源。' : '请选择来源 1 至 7 或 all。';
    }
    await getIoRedis().hset(key, limit ? 'limit' : 'source', value);

    return limit ? '每页展示 ' + value + ' 个来源。' : '默认攻略已切换为' + (value ? sources[value - 1][0] : '全部来源') + '。';
  }
  const config = await getIoRedis()
    .hgetall(key)
    .catch(() => ({ source: '1', limit: '7' }));

  return { source: /^[0-7]$/.test(config.source) ? Number(config.source) : 1, limit: /^[1-7]$/.test(config.limit) ? Number(config.limit) : 7 };
}
export async function guides(name: string, source: number, refresh: boolean, page: number, limit = 7, game: 'gs' | 'zzz' = 'zzz') {
  const ids = source ? [source] : collections.map((_, i) => i + 1);
  const responses = await Promise.all(ids.map(id => (game === 'gs' ? roleSource(id, refresh, name) : load(id, refresh))));

  return guidePage(name, source, page, limit, ids, responses, game === 'zzz');
}

export function guidePage(
  name: string,
  source: number,
  page: number,
  limit: number,
  ids: number[],
  responses: Awaited<ReturnType<typeof loadCollection>>[],
  agent = false
) {
  const missing = ids.filter((_, i) => !responses[i]);
  const stale = responses.some(x => x && Date.now() - x.time >= ttl);
  const matches = responses.flatMap(c => c?.posts.find(x => !agent || matchesAgent(x.title, name)) ?? []).sort((a, b) => b.time - a.time);
  const selected = source ? matches[0] : undefined;
  const active = source < 0 ? (selected?.source ?? 0) : source;
  const pages = Math.max(1, selected?.images.length ?? Math.ceil(matches.length / limit));
  const current = Math.max(1, Math.min(page, pages));
  const rows = source ? matches : matches.slice((current - 1) * limit, current * limit);
  const img = selected?.images[current - 1];

  return {
    name,
    source: active,
    total: matches.length,
    stale,
    missing,
    rows,
    selected,
    pages,
    page: current,
    ...postImage(img)
  };
}
export type GuideData = Awaited<ReturnType<typeof guides>>;
