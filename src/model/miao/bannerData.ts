import { cached } from './wiki.js';

const root = 'https://nikolai1997.github.io/paimon-toolbox-data/';

type Event = { banner?: string; name?: string; from: string; to: string; type: number; version: string; upOrangeList: number[]; upPurpleList: number[] };
type Item = { name: string; id: number; rarity: number };
export type BannerRecord = { banner?: string; title?: string; version: string; start: string };
type History = { name: string; rarity: number; records: BannerRecord[] };
const day = 86400000;
const chinaDate = (ms: number) => new Date(ms + 8 * 3600000).toISOString().slice(0, 10);

async function read<T>(file: string) {
  const res = await fetch(root + file + '.json', { redirect: 'error', signal: AbortSignal.timeout(9000) });

  if (!res.ok) {
    throw Error('祈愿档案暂不可用');
  }
  const data = await res.json();

  if (!Array.isArray(data) || !data.length) {
    throw Error('祈愿档案格式异常');
  }

  return data as T[];
}

// 只统计已开启的角色活动和武器活动祈愿。同日双角色池的四星 UP 只计一期。
export function bannerHistory(events: Event[], items: Item[], weapon: boolean, now = Date.now()) {
  const names = new Map(items.filter(x => typeof x.name === 'string' && x.name.trim()).map(x => [Number(x.id), x.name.trim()]));
  const all = new Map<number, History>();
  const windows = new Map<number, number>();
  let missing = false;

  for (const e of events) {
    if (!(weapon ? e.type === 302 : [301, 400].includes(e.type))) {
      continue;
    }
    const start = Date.parse(e.from),
      end = Date.parse(e.to);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start >= end ||
      !Array.isArray(e.upOrangeList) ||
      !Array.isArray(e.upPurpleList) ||
      typeof e.version !== 'string'
    ) {
      throw Error('卡池时间或列表异常');
    }
    if (start > now) {
      continue;
    }
    windows.set(start, Math.max(windows.get(start) ?? 0, end));
    for (const rarity of [5, 4]) {
      for (const rawId of rarity === 5 ? e.upOrangeList : e.upPurpleList) {
        const id = Number(rawId);
        const name = names.get(id);

        if (!name) {
          missing = true;
          continue;
        }
        const entry = all.get(id) ?? { name, rarity, records: [] };
        const date = chinaDate(start);

        if (!entry.records.some(row => row.start === date)) {
          entry.records.push({
            start: date,
            version: e.version,
            ...(typeof e.banner === 'string' && e.banner.startsWith('https://') && e.banner.length <= 2048
              ? { banner: e.banner, title: typeof e.name === 'string' ? e.name : undefined }
              : {})
          });
        }
        all.set(id, entry);
      }
    }
  }
  if (!all.size) {
    throw Error('当前没有可核对的祈愿档案');
  }
  let last = 0;
  const gaps: string[] = [];

  for (const [start, end] of [...windows].sort(([a], [b]) => a - b)) {
    if (last && start - last > day * 7) {
      gaps.push(chinaDate(last) + ' 至 ' + chinaDate(start));
    }
    last = Math.max(last, end);
  }
  const list = [...all.values()];

  for (const item of list) {
    item.records.sort((a, b) => b.start.localeCompare(a.start));
  }
  list.sort((a, b) => a.records[0].start.localeCompare(b.records[0].start) || a.name.localeCompare(b.name, 'zh-CN'));
  const notes = ['派蒙工具箱社区档案 · 不含集录祈愿'];

  if (gaps.length) {
    notes.push('疑似缺档区间 ' + gaps.slice(-2).join('、') + (gaps.length > 2 ? ' 等' : ''));
  }
  if (missing) {
    notes.push('部分条目未识别');
  }

  return { list, source: notes.join(' ｜ '), through: chinaDate(Math.min(last, now)) };
}

export function getBannerHistory(weapon: boolean) {
  const key = weapon ? 'weapons' : 'characters';

  return cached('up-history-v2-' + key, 6 * 3600000, async () => {
    const [events, items] = await Promise.all([read<Event>('gacha-events'), read<Item>(key)]);

    return bannerHistory(events, items, weapon);
  });
}
