import { SR_FACE } from '@src/assets/character/index.js';
import { loadCollection, type Entry, resources } from './postCollection';
import { guidePage } from './communityGuide';
import { roleMatches } from './gsGuide';
type Game = 'gs' | 'sr';
const sources = {
  gs: [
    ['再无四月的友人A.', 428421],
    ['辅导员', 1164644],
    ['摸鱼摆烂夏日日', 1362644]
  ],
  sr: [
    ['小橙子阿', 1998643],
    ['紫喵Azunya', 2146693],
    ['让我摸个鱼吧Moyu', 2279356]
  ]
} as const;
const third = ['雷电将军', '珊瑚宫心海', '菲谢尔', '托马', '八重神子', '九条裟罗', '辛焱', '神里绫华'];

// 合集中的首图常常是封面，先保留作者的材料总览，再提供其余正文配图。
export function materialPosts(game: Game, input: Entry[], source: number) {
  return input.flatMap(x => {
    const title = x?.post?.subject;

    if (x?.post?.game_id !== resources[game].gid || typeof title !== 'string' || !Array.isArray(x.image_list)) {
      return [];
    }
    if (game === 'sr' && (source === 1 ? !/角色攻略/.test(title) || !/养成|材料/.test(title) : !/材料|素材/.test(title))) {
      return [];
    }
    const start = game === 'gs' ? [third.some(n => title.includes(n)) ? 2 : 1, 0, 2][source - 1] : [2, 0, 0][source - 1];
    // 小橙子阿的新版长图系列把升级材料放在最后一张正文图，后面还有装饰条。
    let preferred = x.image_list[start];

    if (game === 'sr' && source === 1) {
      const portrait = (img: Entry['image_list'][number]) => img?.width === 1242 && img.height === 1600;

      if (portrait(preferred)) {
        preferred = [...x.image_list].reverse().find(portrait) ?? preferred;
      } else if (preferred?.height > preferred?.width * 2) {
        preferred = x.image_list.find(img => img?.width === 4026 && [2774, 2723].includes(img.height)) ?? preferred;
      }
    }
    const images = preferred ? [preferred, ...x.image_list.filter(y => y !== preferred)] : x.image_list;

    return [{ ...x, image_list: images }];
  });
}
export function matchesMaterial(game: Game, name: string, title: string) {
  if (game === 'gs') {
    return roleMatches(title, name);
  }
  const key = (s: string) => s.replace(/[\s·•・]/g, '');
  const text = key(title),
    n = key(name);

  if (!n || !text.includes(n)) {
    return false;
  }

  return ![...SR_FACE].some(other => key(other).length > n.length && key(other).includes(n) && text.includes(key(other)));
}
export async function materialGuides(game: Game, name: string, source: number, refresh: boolean, page: number) {
  const ids = source > 0 ? [source] : [1, 2, 3];
  const responses = await Promise.all(
    ids.map(async id => {
      const collection = await loadCollection(id, refresh, game, sources[game][id - 1], (posts, n) => materialPosts(game, posts, n), 'material-v2');

      if (!collection) {
        return null;
      }

      return { ...collection, posts: collection.posts.filter(p => p.images.length && matchesMaterial(game, name, p.title)) };
    })
  );

  return guidePage(name, source, page, 3, ids, responses);
}
