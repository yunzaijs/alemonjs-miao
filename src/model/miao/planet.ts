interface Planet {
  uid: string;
  at: number;
  name: string;
  house: number | null;
  tree: number | null;
  days: number | null;
  percent: number | null;
  current: number | null;
  neighbors: unknown[] | null;
}
export type PlanetQuery = (user: string, refresh?: boolean) => Promise<{ data: Planet } | { error: string }>;
export function snapshot(p: Planet) {
  return { at: p.at, name: p.name, 房屋: p.house, 露卡树: p.tree, 入住: p.days, 居邻: p.neighbors?.length ?? null, 收藏: p.percent, 图鉴: p.current };
}
export type Snapshot = ReturnType<typeof snapshot>;
export const metrics = ['房屋', '露卡树', '入住', '居邻', '收藏', '图鉴'] as const;
const unit = { 房屋: '分', 露卡树: '级', 入住: '天', 居邻: '位', 收藏: '%', 图鉴: '项' };

export function stamp(at: number) {
  return new Date(at + 8 * 3600000).toISOString().slice(5, 16).replace('T', ' ');
}
export function compare(now: Snapshot, old: Snapshot) {
  return [
    stamp(old.at) + ' → ' + stamp(now.at),
    ...metrics.map(k => {
      const a = old[k],
        b = now[k];

      if (a === null || b === null) {
        return k + '　数据不足';
      }
      const diff = Number((b - a).toFixed(2));

      return k + '　' + a + ' → ' + b + unit[k] + '　' + (diff > 0 ? '+' : '') + diff + (k === '收藏' ? ' 个百分点' : '');
    })
  ];
}
export function ranking(samples: Snapshot[], cmd: string, limit: number, now = Date.now()) {
  const key = metrics.find(k => cmd.startsWith(k))!;
  const rows = samples.filter(r => r[key] !== null && now - r.at < 30 * 86400000).sort((a, b) => Number(b[key]) - Number(a[key]) || b.at - a.at);

  return [
    '本群近 30 天主动提交 · ' + rows.length + ' 人',
    ...rows.slice(0, limit).map((r, i) => i + 1 + '. ' + r.name + '　' + r[key] + unit[key] + '　' + stamp(r.at)),
    '/星布提交排名　/星布退出排名'
  ];
}
