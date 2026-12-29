import { cached } from './wiki';
import { agentName, key } from './zzzNames';

export const groups = ['普通攻击', '闪避', '支援技', '特殊技', '连携技', '核心技'];
const parts = ['basic', 'dodge', 'assist', 'special', 'chain'];
const buttons: Record<string, string> = {
  Icon_Normal: '普攻',
  Icon_Special: '特殊技',
  Icon_Evade: '闪避',
  Icon_Switch: '换人',
  Icon_UltimateReady: '终结技',
  Icon_SpecialReady: '强化特殊技'
};
const plain = (s: string) => String(s ?? '')
    .replace(/<IconMap:(\w+)>/g, (_, icon: string) => '【' + (buttons[icon] ?? '按键') + '】')
    .replace(/<[^>]*>/g, '')
    .replace(/\\n/g, '\n')
    .trim();

type Rate = { name: string; desc: string; param?: Record<string, { main: number; growth: number; format: string }> };
type Part = { name: string; desc?: string; param?: Rate[]; potential?: number[] };
type Agent = {
  id: number;
  name: string;
  skill: Record<string, { description: Part[] }>;
  passive: { level: Record<string, { level: number; name: string[]; desc: string[]; potential?: number[] }> };
  talent: Record<string, { level: number; name: string; desc: string }>;
};
type Item = { title: string; body: string; rates: { label: string; value: string }[] };
export function levels(raw = '') {
  const nums = raw.trim() ? raw.trim().split(/[.\s]+/) : [];
  const result = [12, 12, 12, 12, 12, 6];

  if (nums.length > 6) {
    return null;
  }
  for (const [i, s] of nums.entries()) {
    const n = i === 5 && /^[a-f]$/i.test(s) ? s.toUpperCase().charCodeAt(0) - 64 : Number(s);

    if (!Number.isInteger(n) || n < (i === 5 ? 0 : 1) || n > result[i]) {
      return null;
    }
    result[i] = n;
  }

  return result;
}
function rate(x: Rate, n: number) {
  const p = Object.values(x.param ?? {})[0];

  if (!p) {
    return plain(x.desc).replace(/\{Skill:[^}]+\}/g, '—');
  }
  const val = Number(p.main) + Number(p.growth ?? 0) * (n - 1);

  if (!Number.isFinite(val)) {
    return '—';
  }

  return p.format === '%' ? val / 100 + '%' : String(val);
}
export function skillPage(a: Agent, lv: number[], cinema: boolean, requested: number, boost = false) {
  const pages = cinema ? 2 : 6,
    page = Math.min(pages, Math.max(1, requested)),
    n = lv[page - 1];
  const core = Object.values(a.passive.level);
  const hasBoost = core.some(x => x.potential?.some(v => v > 0)) || Object.values(a.skill).some(x => x.description.some(d => d.potential?.some(v => v > 0)));
  const enhanced = boost && hasBoost && !cinema;
  const applicable = (x: { potential?: number[] }) => !x.potential?.length || (enhanced ? x.potential.some(v => v > 0) : x.potential.includes(0));
  const items: Item[] = [];

  if (cinema) {
    for (const t of Object.values(a.talent)
      .sort((x, y) => x.level - y.level)
      .slice((page - 1) * 3, page * 3)) {
      items.push({ title: t.level + '  /  ' + plain(t.name), body: plain(t.desc), rates: [] });
    }
  } else if (page === 6) {
    const pass = core.find(x => x.level === n + 1 && applicable(x));

    pass?.name.forEach((name, i) => items.push({ title: plain(name), body: plain(pass.desc[i]), rates: [] }));
  } else {
    const descriptions = a.skill[parts[page - 1]]?.description.filter(applicable) ?? [];

    for (const part of descriptions) {
      const title = plain(part.name);
      let item = items.find(x => x.title === title);

      if (!item) {
        item = { title, body: '', rates: [] };
        items.push(item);
      }
      if (part.desc) {
        item.body = [item.body, plain(part.desc)].filter(Boolean).join('\n');
      }
      if (part.param) {
        item.rates.push(...part.param.map(x => ({ label: plain(x.name), value: rate(x, n) })));
      }
    }
  }

  return {
    name: a.name,
    items,
    page,
    pages,
    cinema,
    enhanced,
    hasBoost,
    level: page === 6 ? ['初始', 'A', 'B', 'C', 'D', 'E', 'F'][n] : 'Lv.' + n,
    section: cinema ? '意象影画' : groups[page - 1]
  };
}
const root = 'https://static.nanoka.cc/';

async function request<T>(path: string) {
  const res = await fetch(root + path, { redirect: 'error', signal: AbortSignal.timeout(9000) });

  if (!res.ok) {
    throw Error('代理人资料暂不可用');
  }

  return (await res.json()) as T;
}
export async function loadAgent(input: string) {
  const version = await cached('nanoka-version', 12 * 3600000, async () => {
    const v = (await request<{ zzz: { latest: string } }>('manifest.json')).zzz.latest;

    if (!/^\d+\.\d+\.\d+\+\d+$/.test(v)) {
      throw Error('版本无效');
    }

    return v;
  });

  if (!version) {
    throw Error('无版本');
  }
  const base = 'zzz/' + version + '/';
  const index = await cached('nanoka-roles-' + version, 7 * 86400000, () => request<Record<string, { zh: string; en: string; code: string }>>(base + 'character.json')
  );
  const name = agentName(input);
  const id = Object.entries(index ?? {}).find(([k, x]) => /^\d+$/.test(k) && name && [x.zh, x.en, x.code].some(s => s && key(s) === name))?.[0];

  if (!id) {
    return null;
  }
  const entry = await cached('nanoka-agent-' + id, 24 * 3600000, async () => {
    const data = await request<Agent>(base + 'zh/character/' + id + '.json');

    if (String(data.id) !== id || !data.name || !data.skill || !data.talent || !data.passive?.level) {
      throw Error('资料不完整');
    }

    return { version, data };
  });

  if (!entry) {
    throw Error('资料获取失败');
  }

  return entry;
}
