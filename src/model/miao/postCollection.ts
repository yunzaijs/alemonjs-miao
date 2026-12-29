import { cached } from './wiki';
export const resources = {
  gs: { gid: 2, path: 'ys', prefix: '原神', currency: '原石' },
  sr: { gid: 6, path: 'sr', prefix: '星铁', currency: '星琼' },
  zzz: { gid: 8, path: 'zzz', prefix: '绝区零', currency: '菲林' },
  bh3: { gid: 1, path: 'bh3', prefix: '崩三', currency: '水晶' }
} as const;
export type ResourceGame = keyof typeof resources;
type Asset = { image_id?: string; url: string; width: number; height: number; format: string; is_deleted?: boolean };
export type Entry = {
  post: { subject: string; post_id: string; structured_content?: string; game_id?: number; view_type?: number; created_at: number };
  user?: { nickname: string };
  image_list: Asset[];
};
const host = /^https:\/\/upload-bbs\.miyoushe\.com\/upload\/[\w/.-]+\.(png|jpeg|jpg|webp)$/i;

export function parsePosts(posts: Entry[], source: number, game: ResourceGame, author: string) {
  return posts
    .flatMap(x => {
      const p = x?.post;

      if (
        typeof p?.subject !== 'string' ||
        !p.subject ||
        !/^\d{1,15}$/.test(p.post_id) ||
        !Number.isSafeInteger(p.created_at) ||
        p.created_at < 1 ||
        p.created_at > 1e10
      ) {
        return [];
      }
      const images = (Array.isArray(x.image_list) ? x.image_list : []).filter(
        a => !a?.is_deleted &&
          host.test(a?.url) &&
          Number.isSafeInteger(a.width) &&
          Number.isSafeInteger(a.height) &&
          a.width > 0 &&
          a.height > 0 &&
          a.format !== 'gif'
      );
      const route =
        game !== 'zzz' || source === 5
          ? images.filter(
              (img, i) => img.width >= 500 && img.height >= 300 && img.width / img.height < 3 && !(i === 0 && images.length > 1 && img.width / img.height >= 2)
            )
          : [];
      const primary = images.reduce((best, img) => (img.width * img.height > best.width * best.height ? img : best), images[0]);

      // 合集长图往往把前面的分段图拼在一起，先展示可直接阅读的图，再保留合并图和封面。
      const first =
        primary && primary.height > primary.width * 4
          ? (images.find(a => a.width >= 600 && a.height >= a.width && a.height <= a.width * 3) ?? primary)
          : primary;

      return [
        {
          source,
          title: p.subject.slice(0, 140),
          author: x.user?.nickname ?? author,
          url: 'https://www.miyoushe.com/' + resources[game].path + '/article/' + p.post_id,
          date: new Date((p.created_at + 28800) * 1000).toISOString().slice(0, 10),
          time: p.created_at,
          images: first
            ? (route.length ? route : [first, ...images.filter(a => a.url !== first.url)]).map(a => ({
                url: a.url,
                width: a.width,
                height: a.height
              }))
            : []
        }
      ];
    })
    .sort((a, b) => b.time - a.time);
}
export const ttl = 6 * 3600000;

export function loadCollection(
  source: number,
  refresh: boolean,
  game: 'gs' | 'zzz' | 'sr',
  [author, id]: readonly [string, number],
  transform?: (posts: Entry[], source: number) => Entry[],
  variant?: 'material-v2'
) {
  return loadPosts(
    game + '-' + (variant ?? (transform ? 'role-v1' : 'guide-v1')) + '-' + id,
    'https://bbs-api.mihoyo.com/post/wapi/getPostFullInCollection?gids=' +
      resources[game].gid +
      (game === 'zzz' ? '' : '&order_type=2') +
      '&collection_id=' +
      id,
    refresh,
    source,
    game,
    author,
    transform
  );
}
export function searchGuide(version: string, refresh: boolean, estimate = false, game: ResourceGame = 'gs') {
  if (!(estimate && !version) && !/^\d{1,2}\.\d{1,2}$/.test(version)) {
    throw Error('无效版本');
  }

  const { currency, gid } = resources[game];
  const query = version ? version + currency + '预估' : game === 'gs' ? '版本原石统计' : currency + '资源统计';

  return loadPosts(
    (estimate ? game + '-estimate-v3-' : 'gs-abyss-v1-') + (version || 'recent'),
    'https://bbs-api.miyoushe.com/post/wapi/searchPosts?keyword=' +
      encodeURIComponent(estimate ? query : version + '深境螺旋') +
      '&gids=' +
      gid +
      '&size=20&last_id=0&sort_type=' +
      (version || game !== 'gs' ? 1 : 2),
    refresh,
    5,
    game,
    '米游社作者'
  );
}
function loadPosts(
  key: string,
  url: string,
  refresh: boolean,
  source: number,
  game: ResourceGame,
  author: string,
  transform?: (posts: Entry[], source: number) => Entry[]
) {
  return cached(key, refresh ? 60000 : ttl, async () => {
    const response = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(9500)
    });

    if (!response.ok) {
      throw Error('无法读取合集');
    }
    const body = (await response.json()) as { retcode: number; data?: { posts?: Entry[] } };

    if (body.retcode !== 0 || !Array.isArray(body.data?.posts)) {
      throw Error('合集异常');
    }

    return {
      time: Date.now(),
      posts: parsePosts(
        transform
          ? transform(body.data.posts, source)
          : key.includes('-estimate-')
            ? body.data.posts.filter(x => x?.post?.view_type !== 5 && x?.post?.game_id === resources[game].gid)
            : body.data.posts,
        source,
        game,
        author
      )
    };
  }).catch(() => null);
}
export function postImage(img?: { url: string; width: number; height: number }) {
  const width = img ? Math.max(1, Math.min(760, Math.floor((3900 * img.width) / img.height))) : 0;
  const icon = img && host.test(img.url) ? img.url + '?x-oss-process=image/resize,w_' + width + '/quality,q_83/format,webp' : '';

  return { preview: { icon }, original: img && host.test(img.url) ? img.url : '' };
}
