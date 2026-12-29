import { cached } from './wiki';
import type { Panel, PanelSource } from './zzzPanel';
type Stats = Record<string, number>;
type Stat = { PropertyId: number; PropertyValue: number; PropertyLevel?: number };
type Avatar = { Name: string; ProfessionType: string; BaseProps: Stats; GrowthProps: Stats; PromotionProps: Stats[]; CoreEnhancementProps: Stats[] };
type Weapon = { ItemName: string; MainStat: Stat; SecondaryStat: Stat };
type Equipment = { Items: Record<string, { SuitId: number; Rarity: number }>; Suits: Record<string, { Name: string; SetBonusProps: Stats }> };
type Dict = {
  avatars: Record<string, Avatar>;
  weapons: Record<string, Weapon>;
  equipments: Equipment;
  property: Record<string, { Name: string; Format: string }>;
  locs: Record<string, Record<string, string>>;
};
type RawAgent = {
  Id: number;
  IsHidden?: boolean;
  Level: number;
  TalentLevel?: number;
  CoreSkillEnhancement?: number;
  PromotionLevel?: number;
  SkillLevelList?: { Index?: number; Level: number }[];
  Weapon?: { Id: number; Level: number; BreakLevel?: number; UpgradeLevel?: number };
  EquippedList?: { Slot: number; Equipment?: { Id: number; Level?: number; MainPropertyList?: Stat[]; MainStatList?: Stat[]; RandomPropertyList?: Stat[] } }[];
};
type ResponseData = {
  uid?: number | string;
  ttl?: number;
  PlayerInfo?: { SocialDetail?: { ProfileDetail?: { Uid?: number | string } }; ShowcaseDetail?: { AvatarList?: RawAgent[] } };
};
const root = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/';

async function get<T>(url: string) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'alemonjs-miao/1.0' },
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(9000)
  });

  if (!response.ok) {
    throw Error('Enka ' + response.status);
  }

  return (await response.json()) as T;
}
async function lookup<K extends keyof Dict>(name: K) {
  const data = await cached('zzz-enka-' + name, 86400000, async () => {
    const value = await get<Dict[K]>(root + name + '.json');

    if (!value || typeof value !== 'object' || !Object.keys(value).length) {
      throw Error('字典缺失');
    }

    return value;
  });

  if (!data) {
    throw Error('资料不可用');
  }

  return data;
}
function num(v: unknown, max: number) {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > max) {
    throw Error('公开数据异常');
  }

  return v;
}
const pct = (v: number) => Number((v / 100).toFixed(2)) + '%';
const roles: Record<string, string> = { Attack: '强攻', Support: '支援', Stun: '击破', Defense: '防护', Anomaly: '异常', Rupture: '命破' };

export function convertEnka(a: RawAgent, d: Dict): Panel {
  const meta = d.avatars[a.Id],
    zh = d.locs['zh-cn'];
  const rank = num(a.TalentLevel ?? 0, 6),
    level = num(a.Level, 60),
    core = num(a.CoreSkillEnhancement ?? 0, 6);
  const promotion = meta?.PromotionProps[num(a.PromotionLevel ?? 0, 5)];
  const enhanced = meta?.CoreEnhancementProps[core];
  const name = zh[meta?.Name];

  if (!level || !name || !promotion || !enhanced) {
    throw Error('缺少代理人资料');
  }
  const stats: Stats = {};

  function add(id: string, v: number) {
    if (!/^\d{5}$/.test(id) || !Number.isFinite(v)) {
      throw Error('属性数据异常');
    }
    stats[id] = (stats[id] ?? 0) + v;
  }
  for (const id of new Set([...Object.keys(meta.BaseProps), ...Object.keys(meta.GrowthProps), ...Object.keys(promotion), ...Object.keys(enhanced)])) {
    add(id, (meta.BaseProps[id] ?? 0) + Math.floor(((meta.GrowthProps[id] ?? 0) * (level - 1)) / 10000) + (promotion[id] ?? 0) + (enhanced[id] ?? 0));
  }
  function stat(p: Stat, factor: number) {
    const id = String(p.PropertyId),
      info = d.property[id];
    const value = Math.floor(p.PropertyValue * factor + 1e-7);

    add(id, value);

    return { id, name: zh[info?.Name] || '属性 ' + id, value: info?.Format.includes('%') ? pct(value) : String(value) };
  }
  const w = a.Weapon;
  let weapon: Panel['weapon'] = null;

  if (w?.Id) {
    const item = d.weapons[w.Id],
      lv = num(w.Level, 60),
      b = num(w.BreakLevel ?? 0, 5);

    if (!item || !lv) {
      throw Error('音擎资料缺失');
    }
    weapon = {
      id: w.Id,
      name: zh[item.ItemName] || String(w.Id),
      level: String(lv),
      star: String(num(w.UpgradeLevel ?? 1, 5)),
      stats: [stat(item.MainStat, 1 + 0.1568166666666667 * lv + 0.8922 * b), stat(item.SecondaryStat, 1 + 0.3 * b)]
    };
  }
  const sets = new Map<number, number>();
  const slots = new Set<number>();
  const disks: Panel['disks'] = [];

  for (const entry of a.EquippedList ?? []) {
    const e = entry.Equipment;

    if (!e?.Id) {
      continue;
    }
    const slot = num(entry.Slot, 6),
      lv = num(e.Level ?? 0, 15),
      item = d.equipments.Items[e.Id];
    const scale = [0, 0, 0.3, 0.25, 0.2][item?.Rarity];

    if (!slot || slots.has(slot) || !scale) {
      throw Error('驱动盘数据不完整');
    }
    slots.add(slot);
    const main = e.MainPropertyList ?? e.MainStatList;

    if (!main?.length) {
      throw Error('缺失主词条');
    }
    const suit = d.equipments.Suits[item.SuitId];
    const count = (sets.get(item.SuitId) ?? 0) + 1;

    sets.set(item.SuitId, count);
    if (count === 2) {
      for (const [id, value] of Object.entries(suit.SetBonusProps)) {
        add(id, value);
      }
    }
    disks.push({
      slot: String(slot),
      rarity: String(item.Rarity),
      level: String(lv),
      setId: item.SuitId,
      name: zh[suit.Name] || String(item.SuitId),
      main: main.map(p => stat(p, 1 + scale * lv)),
      subs: (e.RandomPropertyList ?? []).map(p => ({ ...stat(p, num(p.PropertyLevel ?? 1, 6)), rolls: p.PropertyLevel ?? 1 }))
    });
  }
  function total(id: string) {
    return (stats[id + '01'] ?? 0) * (1 + (stats[id + '02'] ?? 0) / 10000) + (stats[id + '03'] ?? 0);
  }
  const properties = Object.entries({
    111: '生命值',
    121: '攻击力',
    131: '防御力',
    122: '冲击力',
    201: '暴击率',
    211: '暴击伤害',
    312: '异常精通',
    314: '异常掌控',
    231: '穿透率',
    232: '穿透值',
    317: '冰属性伤害加成'
  })
    .filter(([id]) => (id === '317' && [1091, 1191].includes(a.Id)) || stats[id + '01'] !== undefined || stats[id + '03'] !== undefined)
    .map(([id, title]) => ({
      name: title,
      base: String(stats[id + '01'] ?? 0),
      value: ['201', '211', '231', '317'].includes(id) ? pct(total(id)) : String(Math.floor(total(id)))
    }));
  const skills = (a.SkillLevelList ?? []).map(s => ({
    type: String(num(s.Index ?? 0, 6)),
    level: String(num(s.Level, 12) + (s.Index === 5 ? 0 : rank >= 5 ? 4 : rank >= 3 ? 2 : 0))
  }));

  if (!skills.some(x => x.type === '5')) {
    skills.push({ type: '5', level: String(core) });
  }

  return {
    id: String(a.Id),
    name,
    full: name,
    level: String(level),
    rank: String(rank),
    camp: roles[meta.ProfessionType] ?? '',
    chosen: true,
    profession: meta.ProfessionType === 'Rupture' ? '6' : meta.ProfessionType,
    properties,
    skills,
    weapon,
    disks
  };
}
export function visible(data: ResponseData, uid: string) {
  const ids = [data.uid, data.PlayerInfo?.SocialDetail?.ProfileDetail?.Uid].filter(v => v !== undefined);
  const raw = data.PlayerInfo?.ShowcaseDetail?.AvatarList;

  if (!ids.length || ids.some(id => String(id) !== uid) || !Array.isArray(raw) || raw.length > 20) {
    throw Error('无法核对公开展柜');
  }

  const shown = raw.filter(a => a && (a.IsHidden === false || a.IsHidden === undefined) && Number.isInteger(a.Id) && a.Id > 0);

  if (new Set(shown.map(x => x.Id)).size !== shown.length) {
    throw Error('重复代理人');
  }

  return shown;
}
const pending = new Map<string, Promise<PanelSource>>();
const recent = new Map<string, { until: number; source: PanelSource }>();

async function read(uid: string) {
  const data = await get<ResponseData>('https://enka.network/api/zzz/uid/' + uid);
  const entries = visible(data, uid);
  const panels: Panel[] = [];
  const rows: PanelSource['rows'] = [];

  if (entries.length) {
    const [avatars, locs, weapons, equipments, property] = await Promise.all([
      lookup('avatars'),
      lookup('locs'),
      lookup('weapons'),
      lookup('equipments'),
      lookup('property')
    ]);
    const dict = { avatars, locs, weapons, equipments, property };

    for (const a of entries) {
      try {
        const panel = convertEnka(a, dict);

        panels.push(panel);
        rows.push(panel);
      } catch {
        rows.push({
          id: String(a.Id),
          name: locs['zh-cn'][avatars[a.Id]?.Name] ?? String(a.Id),
          level: String(a.Level ?? '—'),
          rank: String(a.TalentLevel ?? 0),
          chosen: true,
          full: '',
          camp: '详情资料不完整',
          profession: ''
        });
      }
    }
  }
  const source: PanelSource = {
    rows,
    current: () => Promise.resolve(true),
    detail: id => {
      const panel = panels.find(x => x.id === id);

      return panel ? Promise.resolve(panel) : Promise.reject(Error('未展示或资料缺失'));
    }
  };
  const ttl = Number.isSafeInteger(data.ttl) ? Math.max(1, data.ttl!) : 60;

  if (recent.size >= 128) {
    recent.delete(recent.keys().next().value!);
  }
  const ms = Math.min(ttl, 86400) * 1000;

  recent.set(uid, { until: Date.now() + ms, source });
  setTimeout(() => {
    if (recent.get(uid)?.source === source) {
      recent.delete(uid);
    }
  }, ms).unref();

  return source;
}
export function openShowcase(uid: string) {
  if (!/^(?:[1-9]\d{8}|1[0357]\d{8})$/.test(uid)) {
    return Promise.reject<PanelSource>(Error('UID 无效'));
  }
  const old = recent.get(uid);

  if (old && old.until > Date.now()) {
    return Promise.resolve(old.source);
  }
  recent.delete(uid);
  if (!pending.has(uid)) {
    pending.set(
      uid,
      read(uid).finally(() => pending.delete(uid))
    );
  }

  return pending.get(uid)!;
}
