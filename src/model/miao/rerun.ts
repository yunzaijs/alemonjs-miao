import { miaoRouteRules } from '@src/constants/mihoyo';
import { poolFields, poolRecords, instant, type PoolRecord } from './poolData';
import { resolveItem } from './poolHistory';
import type { Game, Alias } from './roleAlias';
import { reportPage } from './report';
const day = 86400000;
// miao-plugin/apps/profile/CharacterList.js STANDARD_GOLD，适用于原神五星间隔排行。
const standard = new Set(
  '迪卢克 琴 七七 莫娜 刻晴 提纳里 迪希雅 梦见月瑞希 天空之翼 阿莫斯之弓 天空之刃 风鹰剑 天空之傲 狼的末路 天空之脊 和璞鸢 天空之卷 四风原典'.split(' ')
);

type Span = { first: string; last: string; from: number; to: number; gap?: number };
type History = { name: string; star: number; equipment: boolean; spans: Span[] };
export const localDate = (ms: number) => new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
export function collectRuns(rows: PoolRecord[], now: number) {
  const entries = new Map<string, History>();
  let through = 0;

  for (const r of rows.filter(x => !x.mix && instant(x.from) <= now).sort((a, b) => a.from.localeCompare(b.from))) {
    const from = instant(r.from),
      to = instant(r.to);

    through = Math.max(through, to);
    for (const key of poolFields) {
      const equipment = key.startsWith('weapon');

      for (const name of r[key]) {
        const id = key + ':' + name;
        const entry: History = entries.get(id) ?? { name, star: Number(key.slice(-1)), equipment, spans: [] };
        const prev = entry.spans.at(-1);
        const version = r.version + r.half;

        if (prev && from <= prev.to + 1000) {
          prev.to = Math.max(prev.to, to);
          prev.last = version;
        } else {
          entry.spans.push({ first: version, last: version, from, to, gap: prev ? Math.floor((from - prev.to) / day) : undefined });
        }
        entries.set(id, entry);
      }
    }
  }
  const items = [...entries.values()].map(entry => {
    const spans = entry.spans.reverse();
    const latest = spans[0];
    const wait = now > latest.to ? Math.floor((now - latest.to) / day) : null;

    return { ...entry, latest, wait, count: spans.length - 1 };
  });

  return { items, through: through ? localDate(Math.min(through, now)) : '无已开记录' };
}

export function rerunQuery(text: string, custom: Alias[] = [], now = Date.now()) {
  const q = miaoRouteRules.rerun.exec(text)?.groups;

  if (!q) {
    throw Error('无法识别复刻查询');
  }
  const game: Game = q.lookupGame === '星铁' || q.rankGame === '星铁' || text.slice(1).startsWith('星铁') ? 'sr' : 'gs';
  const prefix = game === 'sr' ? '/星铁' : '/原神';
  const equipmentName = game === 'sr' ? '光锥' : '武器';
  const term = (q.item ?? q.srItem ?? q.gsItem ?? '').trim();
  const stats = game === 'sr' && !term && !text.includes('未复刻');
  const answers = term ? resolveItem(game, term, custom) : [];
  const { items, through } = collectRuns(poolRecords(game), now);
  const single = answers.length === 1 ? items.find(x => x.name === answers[0]) : undefined;
  const star = single?.star ?? (/^[4四]/.test(q.star ?? q.rankStar ?? '') ? 4 : 5);
  const equipment = single?.equipment ?? ['光锥', '武器'].includes(q.kind ?? q.rankKind ?? '');
  const kind = equipment ? equipmentName : '角色';
  const filterStandard = game === 'gs' && star === 5 && !single;
  const include = !!q.include;
  const catalog = (s: number, gear: boolean, counts = false, show = include) => prefix +
    (counts ? '' : '未复刻') +
    (s === 4 ? '四星' : '五星') +
    (gear ? equipmentName : '角色') +
    (counts ? '复刻统计' : game === 'gs' && s === 5 && show ? '含常驻' : '');
  const common: [string, string][] = [
    ['卡池历史', prefix + '卡池历史'],
    ['查询帮助', prefix + '卡池帮助']
  ];

  if ((term && !single) || (q.rankKind && q.rankKind !== '角色' && q.rankKind !== equipmentName)) {
    const error =
      answers.length > 1
        ? '别名对应多个条目，请改用全名。' + answers.join('、')
        : q.rankKind
          ? '请使用 ' + catalog(star, true)
          : '普通活动池没有匹配的已开记录。请检查名称，集录候选不计入复刻。';

    return { error, actions: [common] };
  }
  const list = items.filter(
    x => x.star === star && x.equipment === equipment && (stats || x.wait !== null) && (!filterStandard || include || !standard.has(x.name))
  );

  list.sort((a, b) => (stats ? b.count - a.count : 0) || a.latest.to - b.latest.to || a.name.localeCompare(b.name, 'zh-CN'));
  const page = reportPage(text, list, 10);
  const detail = reportPage(text, single?.spans ?? [], 9);
  const nav = single ? detail : page;
  const options: [string, string][] = [];

  if (single) {
    options.push(['完整卡池', prefix + single.name + '卡池详情'], ['间隔排行', catalog(star, equipment)]);
  } else {
    options.push([star === 5 ? '四星' : '五星', catalog(9 - star, equipment, stats)], [equipment ? '角色' : equipmentName, catalog(star, !equipment, stats)]);
  }
  if (game === 'sr') {
    options.push([stats ? '按间隔' : '按次数', catalog(star, equipment, !stats)]);
  }
  if (filterStandard) {
    options.push([include ? '隐藏常驻' : '显示常驻', catalog(star, equipment, false, !include)]);
  }
  const shortcuts: [string, string][] = single
    ? []
    : page.items
        .filter(x => x.name.length <= 10)
        .slice(0, 3)
        .map(x => [x.name, prefix + x.name + '复刻间隔']);
  const actions = [nav.buttons, options, shortcuts, common].filter(row => row.length);
  const title = single ? single.name + ' · 复刻间隔' : (star === 4 ? '四星' : '五星') + kind + (stats ? '复刻统计' : '间隔排行');

  return {
    game,
    through,
    asOf: localDate(now),
    scope: filterStandard ? (include ? '含常驻五星' : '隐藏常驻五星') : '',
    stats,
    star,
    equipment,
    kind,
    title,
    actions,
    label: nav.label,
    total: list.length,
    offset: (page.page - 1) * 10,
    single,
    entries: single ? [single] : page.items,
    spans: detail.items
  };
}
export type RerunData = Exclude<ReturnType<typeof rerunQuery>, { error: string }>;
export function spanLabel(span: Span) {
  if (span.first === span.last) {
    return span.first;
  }

  return span.first.slice(0, -2) === span.last.slice(0, -2) ? span.first + '–' + span.last.slice(-2) : span.first + ' 至 ' + span.last;
}
export const waitLabel = (days: number | null) => (days === null ? '档案开放期' : days === 0 ? '不足 1 天' : days + ' 天');
export const gapLabel = (s: Span) => (s.gap === undefined ? '首次收录' : '间隔 ' + waitLabel(s.gap));
export function rerunText(d: RerunData) {
  return [
    d.title,
    d.label,
    '普通活动池 · 档案截至 ' + d.through + (d.scope ? ' · ' + d.scope : ''),
    ...d.entries.map(x => x.name + ' · 复刻 ' + x.count + ' 次 · ' + (x.wait === null ? '档案开放期' : '距上次结束 ' + waitLabel(x.wait))),
    ...d.spans.map(s => spanLabel(s) + ' ' + localDate(s.from) + ' 至 ' + localDate(s.to) + ' · ' + gapLabel(s))
  ].join('\n');
}
