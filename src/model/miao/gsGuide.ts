import { GS_CHARACTERS } from './characters';
import { loadCollection, type Entry, type parsePosts } from './postCollection';
export const gsSources = [
  ['西风驿站', [2319292, 2319293, 2319295, 2319296, 2319299, 2319294, 2319298, 642956]],
  ['原神观测枢', [813033]],
  ['派蒙喵喵屋', [341284]],
  ['OH是姜姜呀', [341523]],
  ['曉K', [1582613]],
  ['坤易', [22148]],
  ['婧枫赛赛', [1812949]]
] as const;
const roster = Object.values(GS_CHARACTERS);

export function gsRole(input: string) {
  return roster.find(x => x.name === input) ?? roster.find(x => x.abbr === input);
}
export function roleMatches(title: string, name: string) {
  if (!name || /铁道|崩坏|绝区零/.test(title)) {
    return false;
  }
  const text = title.replace(/\s/g, '');

  if (name.length === 1) {
    return new RegExp('(?:^|[【「·#、丨—：])' + name + '(?:$|[】」·#、丨✿]|角色|配装|武器|培养|攻略|入门)').test(text);
  }

  return text.includes(name);
}
// 来源四的同一文章包含多名角色，按折叠块关联图像，不依赖配图位置。
export function rolePosts(input: Entry[], source: number) {
  const posts = input.filter(x => x?.post?.game_id === 2);

  if (source !== 4) {
    return posts;
  }
  const rows: Entry[] = [];

  for (const x of posts) {
    try {
      const blocks = JSON.parse(x.post.structured_content ?? '[]');

      for (const block of blocks) {
        const fold = block?.insert?.fold;

        if (!fold?.title || !fold.content) {
          continue;
        }
        const name = fold.title.match(/(?:——|【)([^【】—]{1,20})】/)?.[1];

        if (!name) {
          continue;
        }
        const ids = new Set((JSON.parse(fold.content) as { insert?: { image?: string } }[]).map(y => String(y.insert?.image ?? '')).filter(Boolean));
        const images = x.image_list.filter(y => y.image_id && ids.has(String(y.image_id)));

        if (images.length) {
          rows.push({ ...x, post: { ...x.post, subject: name + ' · ' + x.post.subject }, image_list: images });
        }
      }
    } catch {
      continue;
    }
  }

  return rows;
}
export async function roleSource(source: number, refresh: boolean, input: string) {
  const role = gsRole(input);
  const [author, ids] = gsSources[source - 1];
  const index = ['火', '水', '风', '雷', '草', '冰', '岩'].indexOf(role?.element ?? '');
  const target = source === 1 && index >= 0 && role?.name !== '空' && role?.name !== '荧' ? [ids[index]] : ids;
  const results: Awaited<ReturnType<typeof loadCollection>>[] = [];

  for (const id of target) {
    results.push(await loadCollection(source, refresh, 'gs', [author, id], rolePosts));
  }
  const valid = results.filter(x => x !== null);

  if (!valid.length) {
    return null;
  }
  const match = (p: ReturnType<typeof parsePosts>[number]) => (source === 4 ? p.title.split(' · ')[0] === input : roleMatches(p.title, input));
  const posts = valid
    .flatMap(x => x.posts)
    .filter(p => p.images.length && match(p))
    .sort((a, b) => b.time - a.time);

  for (const p of posts) {
    p.images.sort((a, b) => b.width * b.height - a.width * a.height);
  }

  return { posts, time: Math.min(...valid.map(x => x.time)) };
}
