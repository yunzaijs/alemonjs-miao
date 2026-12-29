import { GS_GACHA_TYPES, SR_GACHA_TYPES, type GachaItem } from './gachaLog';
import { instant, poolRecords, poolName } from './poolData';
import { reportPage, reportArt } from './report';
type Game = 'gs' | 'sr';
type Draw = GachaItem & { faceImg?: string };
type Pools = Record<number, GachaItem[]>;
type ReportRow = { title: string; desc: string; amount: number; art: Draw[]; flag?: string; bar?: number };
const windows = (game: Game) => poolRecords(game)
    .filter(r => !r.mix)
    .map(r => ({ ...r, start: instant(r.from), end: instant(r.to) }));

function inWindow(archive: ReturnType<typeof windows>, x: Draw) {
  const when = instant(x.time);

  return archive.filter(r => r.start <= when && when <= r.end);
}
function versionRows(game: Game, draws: Draw[], filter: string, half: string) {
  const archive = windows(game);
  const groups = new Map<string, { version: string; half: string; list: Draw[] }>();

  for (const x of draws) {
    const hits = inWindow(archive, x);
    const r = hits[0];
    const known = r && hits.every(h => h.version === r.version && h.half === r.half);
    const version = known ? r.version : '未匹配';
    const phase = known ? r.half : '';

    if ((filter && version !== filter) || (half && phase !== half)) {
      continue;
    }
    const key = version + (filter ? phase : '');
    const group = groups.get(key) ?? { version, half: filter ? phase : '', list: [] as Draw[] };

    group.list.push(x);
    groups.set(key, group);
  }
  const rows: ReportRow[] = [];
  let total = 0,
    five = 0,
    four = 0;

  for (const g of groups.values()) {
    const high = g.list.filter(x => x.rankType === 5);
    const mid = g.list.filter(x => x.rankType === 4).length;

    total += g.list.length;
    five += high.length;
    four += mid;
    rows.push({
      title: [g.version, g.version === '未匹配' ? '' : '版本', g.half].filter(Boolean).join(' '),
      desc: '五星 ' + high.length + ' · 四星 ' + mid,
      amount: g.list.length,
      art: high.slice(0, 4),
      flag: high.length > 4 ? '另 ' + (high.length - 4) + ' 件' : ''
    });
  }

  return {
    rows,
    metrics: [
      ['总抽数', total],
      ['五星', five],
      ['四星', four]
    ],
    title: (filter ? filter + half : '版本') + '抽卡统计',
    tag: '版本回顾',
    unit: '抽',
    foot: '按国服卡池档案匹配。时间缺失或归属不明的记录列为未匹配。'
  };
}
function fourRows(game: Game, draws: Draw[], pool: number, title: string) {
  const archive = windows(game);
  let last = -1,
    gap = 0,
    longest = 0,
    sum = 0,
    n = 0,
    four = 0,
    characters = 0,
    known = 0,
    up = 0;
  const groups = new Map<string, ReportRow>();

  for (const [idx, x] of draws.entries()) {
    if (x.rankType < 4) {
      longest = Math.max(longest, ++gap);
      continue;
    }
    gap = 0;
    if (x.rankType !== 4) {
      continue;
    }
    if (last >= 0) {
      sum += idx - last;
      n++;
    }
    last = idx;
    four++;
    const role = x.itemType === '角色';

    if (role) {
      characters++;
    }
    const row = groups.get(x.name) ?? { title: x.name, desc: x.itemType, amount: 0, art: [x] };

    row.amount++;
    groups.set(x.name, row);
    if (![301, 302, 11, 12].includes(pool)) {
      continue;
    }
    const matches = inWindow(archive, x);
    const lists = matches.map(r => (pool === 301 || pool === 11 ? r.char4 : r.weapon4));

    if (!lists.length || lists.some(l => !l.length)) {
      continue;
    }
    const hits = lists.map(l => l.includes(poolName(game, x.name)));

    if (hits.every(h => h === hits[0])) {
      known++;
      if (hits[0]) {
        up++;
      }
    }
  }
  const rows = [...groups.values()].sort((a, b) => b.amount - a.amount);
  const max = rows[0]?.amount || 1;

  for (const row of rows) {
    row.flag = '重复 ' + (row.amount - 1) + ' 次';
    row.bar = (100 * row.amount) / max;
  }

  return {
    title: '四星分析',
    tag: title,
    rows,
    unit: '次',
    metrics: [
      ['四星', four],
      ['平均间隔', n ? (sum / n).toFixed(1) : '—'],
      ['最长连续三星', draws.length ? longest : '—']
    ],
    caption:
      '角色 ' +
      characters +
      ' · ' +
      (game === 'gs' ? '武器' : '光锥') +
      ' ' +
      (four - characters) +
      (known ? ' · 已匹配 UP ' + up + ' / ' + known : ' · 暂无可靠 UP 数据'),
    foot: '平均间隔只统计同池相邻四星。最长连续三星包含首尾可见记录。重复次数按当前存档计算。'
  };
}
export function pullReport(game: Game, pools: Pools, text: string, pool?: number) {
  const version = text.match(/(?:(\d+\.\d+)(上半|中场|下半)?)?版本(?:池)?统计/);
  const four = text.includes('四星分析');
  const names = game === 'gs' ? GS_GACHA_TYPES : SR_GACHA_TYPES;
  const type = pool ?? (game === 'gs' ? 301 : 11);
  const title = names[type];
  const draws = (version ? Object.values(pools).flat() : [...(pools[type] ?? [])]).sort(
    (a, b) => b.time.localeCompare(a.time) || (BigInt(b.id) > BigInt(a.id) ? 1 : a.id === b.id ? 0 : -1)
  );
  const mode = version ? 'version' : four ? 'four' : 'all';
  const base = version
    ? versionRows(game, draws, version[1] ?? '', version[2] ?? '')
    : four
      ? fourRows(game, draws, type, title)
      : {
          rows: draws.map((x, i): ReportRow => ({ title: x.name, desc: x.time, amount: x.rankType, art: [x], flag: '第 ' + (draws.length - i) + ' 抽' })),
          title,
          tag: '全等级记录',
          unit: '星',
          metrics: [
            ['总抽数', draws.length],
            ['五星', draws.filter(x => x.rankType === 5).length],
            ['四星', draws.filter(x => x.rankType === 4).length]
          ],
          foot: '按时间倒序排列，同一秒按记录编号排序。抽数从当前存档最早一条起算。'
        };
  const { rows, metrics, ...rest } = base;
  const page = reportPage(text, rows, version ? 5 : four ? 8 : 12);

  return {
    ...rest,
    ...page,
    game,
    mode,
    metrics: metrics.map(([k, v]): [string, string | number] => [String(k), v]),
    caption: 'caption' in base ? String(base.caption) : '',
    version: version?.[1]
  };
}
export type PullReport = ReturnType<typeof pullReport>;
export async function prepareReport(data: PullReport) {
  const arts = data.items.flatMap(x => x.art);

  await Promise.all(
    [true, false].map(async role => {
      const rows = arts.filter(x => (x.itemType === '角色') === role);
      const icons = await reportArt(rows, role ? data.game : data.game === 'gs' ? 'weapon' : 'lightCone');

      rows.forEach((r, i) => {
        r.faceImg = icons[i].faceImg;
      });
    })
  );
}
