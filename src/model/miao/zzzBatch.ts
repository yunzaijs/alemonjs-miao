import { resolveAgent, type PanelSource } from './zzzPanel';
import { diskReport } from './zzzDisk';

export function targets(text: string) {
  return [...new Set(text.split(/[\s,，、]+/).filter(Boolean))];
}
export async function batchPanels(source: PanelSource, names: string[]) {
  if (!names.length || names.length > 6) {
    throw Error('每次请指定 1 至 6 名代理人');
  }
  const seen = new Set<string>();
  const rows: {
    name: string;
    error: string;
    icon: string;
    id: string;
    level: string;
    rank: string;
    weapon: string;
    attack: string;
    crit: string;
    score: string;
  }[] = [];

  for (const name of names) {
    const a = resolveAgent(source.rows, name);

    if (a && seen.has(a.id)) {
      continue;
    }
    if (!(await source.current())) {
      throw Error('账号已变化');
    }
    if (a) {
      seen.add(a.id);
    }
    const p = a ? await source.detail(a.id).catch(() => undefined) : undefined;
    const entry = {
      name: a?.name ?? name,
      error: '',
      icon: '',
      id: a?.id ?? '',
      level: a?.level ?? '',
      rank: a?.rank ?? '',
      weapon: '',
      attack: '',
      crit: '',
      score: ''
    };

    if (!p) {
      rows.push({ ...entry, error: a ? '详情读取失败' : '名单中没有唯一匹配' });
      continue;
    }
    const score = diskReport(p);

    rows.push({
      ...entry,
      level: p.level,
      rank: p.rank,
      weapon: p.weapon?.name ?? '暂无音擎信息',
      attack: p.properties.find(x => x.name === '攻击力')?.value ?? '—',
      crit: p.properties.find(x => x.name === '暴击率')?.value ?? '—',
      score: score.valid === 6 ? score.sum.toFixed(1) + ' · ' + score.grade : score.valid + ' / 6 盘可评'
    });
  }
  if (!(await source.current())) {
    throw Error('账号已变化');
  }

  return rows;
}
export type BatchRows = Awaited<ReturnType<typeof batchPanels>>;
