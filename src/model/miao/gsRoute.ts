import { resources, type ResourceGame, loadCollection, searchGuide, postImage, ttl, type parsePosts } from './postCollection';
import { loadGsCharacter } from './gsData';
import { GS_CHARACTERS } from './characters';
const sources = [
  ['祈鸢ya', 1845635],
  ['祈鸢ya', 1902839],
  ['新都', 595794],
  ['陌屿s', 2233747],
  ['吃瓜的喵', 1486007],
  ['祈鸢ya', 701708],
  ['七月的休', 17465]
] as const;

type Post = ReturnType<typeof parsePosts>[number];
export function routeMatches(posts: Post[], name: string, character: boolean) {
  const priority = (p: Post) => Number(p.title.startsWith(name)) * 2 + Number(p.images.length > 0);
  const matches = posts.filter(p => {
    const title = p.title.replace(/\s/g, '');

    if (!name || !title.includes(name)) {
      return false;
    }
    if (character) {
      return title
        .replace(/【[^】]*攻略[^】]*】/g, '')
        .split(/突破|养成|培养|材料|素材/)[0]
        .includes(name);
    }

    return title.split(/[（(]/)[0].includes(name) || p.source === 2;
  });

  return [...new Map(matches.map(p => [p.url, p])).values()].sort((a, b) => priority(b) - priority(a) || b.time - a.time);
}
const archives = [
  ['原神观测枢', 347388],
  ['李沐瑟', 980743],
  ['茗血茶', 1519172],
  ['素贞丰', 1912768]
] as const;

export function abyssMatches(posts: Post[], version: string) {
  const relevant = posts.filter(
    p => p.title.match(/\d{1,2}\.\d{1,2}/g)?.includes(version) && /深境螺旋|深渊|螺旋|12层|十二层/.test(p.title) && !/剧诗|剧场/.test(p.title)
  );
  const priority = (p: Post) => Number(p.source !== 5) * 10 + Number(/攻略|站位|配队|打法|思路|阵容|分布/.test(p.title)) * 3 + Number(p.images.length > 0);

  return [...new Map(relevant.map(p => [p.url, p])).values()].sort((a, b) => priority(b) - priority(a) || b.time - a.time);
}
async function abyssSources(version: string, source: string, refresh: boolean) {
  const ids = source ? [Number(source)] : [1, 2, 3, 4];
  const results = await Promise.all(ids.map(i => loadCollection(i, refresh, 'gs', archives[i - 1])));

  if (
    !source &&
    !abyssMatches(
      results.flatMap(x => x?.posts ?? []),
      version
    ).length
  ) {
    results.push(await searchGuide(version, refresh));
  }

  return results;
}
export function estimateMatches(posts: Post[], version?: string, game: ResourceGame = 'gs') {
  const { currency } = resources[game];
  const titlePattern = new RegExp(currency + '.{0,5}(?:统计|盘点|预估|预期|汇总)|(?:统计|预估|盘点).{0,5}' + currency);
  const rows = posts.filter(p => {
    const title = p.title.replace(/\s/g, '');

    if (!p.images.length || /兑换码|[？?]|配队|单日|一天|常驻原石|地图|隐藏空间|抽取建议|邀请码|回归码/.test(title) || !titlePattern.test(title)) {
      return false;
    }
    const numbers = title.match(/\d{1,2}\.\d{1,2}(?![\d万千抽])/g);

    return !!numbers && (!version || numbers.at(-1) === version);
  });
  const rank = (p: Post) => Number(p.title.includes('观测枢')) + Number(/资源统计/.test(p.title)) * 2;

  return [...new Map(rows.map(p => [p.url, p])).values()].sort((a, b) => (version ? rank(b) - rank(a) : 0) || b.time - a.time);
}
export async function routeReport(g: Record<string, string>, refresh: boolean, game: ResourceGame = 'gs') {
  const estimate = !!g.estimate;
  const abyss = !estimate && !!g.version;
  const character = !estimate && !abyss && /培养|养成|突破/.test(g.kind);
  const hunt = !estimate && !abyss && g.kind.includes('讨伐');
  const hero = character ? Object.values(GS_CHARACTERS).find(c => c.name === g.name || c.abbr === g.name) : undefined;
  const name = estimate ? g.version || '近期' : (g.version ?? hero?.name ?? g.name);
  const specialty = character ? loadGsCharacter(name)?.materials.specialty : '';
  const ids = character ? [6, 7] : hunt ? [2] : [1, 3, 4, 5, 2];
  const responses = estimate
    ? [await searchGuide(g.version || '', refresh, true, game)]
    : abyss
      ? await abyssSources(name, g.source, refresh)
      : await Promise.all(ids.map(i => loadCollection(i, refresh, 'gs', sources[i - 1])));
  const matches = estimate
    ? estimateMatches(responses[0]?.posts ?? [], g.version, game)
    : abyss
      ? abyssMatches(
          responses.flatMap(x => x?.posts ?? []),
          name
        )
      : routeMatches(
          responses.flatMap(x => x?.posts ?? []),
          name,
          character
        );
  const selected = g.post ? matches.find(p => p.url.endsWith('/' + g.post)) : matches[0];
  const missing = !!g.post && g.post !== '列表' && !selected;
  const pages = Math.max(1, selected ? selected.images.length : Math.ceil(matches.length / 6));
  const page = Math.min(pages, Math.max(1, Number(g.page) || 1));
  const rows = matches.slice((page - 1) * 6, page * 6);

  return {
    name,
    abyss,
    estimate,
    game,
    ...resources[game],
    character,
    hunt,
    specialty,
    rows,
    selected,
    missing,
    pages,
    page,
    total: matches.length,
    stale: responses.some(x => x && Date.now() - x.time >= ttl),
    unavailable: responses.filter(x => !x).length,
    ...postImage(selected?.images[page - 1])
  };
}
export type RouteReport = Awaited<ReturnType<typeof routeReport>>;
