import { equipmentNames } from './equipmentAlias.js';
import type { Alias } from './roleAlias.js';
import { growthExp, lowWeaponExp } from './growthExp.js';
import { catalog, cached, modernPage, pieces, plainText, request, type Entry } from './wiki';
import { miaoRouteRules } from '@src/constants/mihoyo';

type Material = { name: string; icon: string; num: number };
type Stage = { level: number; materials: Material[] };
type Details = { stages: Stage[]; level: string; stats: string[]; skill: string; materials: Material[] };
type Item = { name?: string; nickname?: string; icon?: string; img?: string; num?: string | number; amount?: number };
const aliases = new Map(
  Object.entries({
    魔女: '炽烈的炎之魔女',
    冰套: '冰风迷途的勇士',
    风套: '翠绿之影',
    草套: '深林的记忆',
    绝缘: '绝缘之旗印',
    宗室: '昔日宗室之仪',
    猎人套: '逐影猎人',
    乐团: '流浪大地的乐团',
    角斗士: '角斗士的终幕礼'
  })
);

export function selectEquipment(rows: Entry[], keyword: string, game?: 'gs' | 'sr', custom: Alias[] = []) {
  const term = aliases.get(keyword) ?? keyword;
  const exact = rows.find(x => x.name === term);

  if (exact) {
    return [exact];
  }

  const targets = game ? equipmentNames(game, term, '', custom) : [...equipmentNames('gs', term, '', custom), ...equipmentNames('sr', term, '', custom)];

  if (targets.length) {
    return rows.filter(r => targets.some(t => t.replace(/[「」]/g, '') === r.name.replace(/[「」]/g, '')));
  }

  return rows.filter(x => x.name.includes(term));
}
function sumMaterials(items: Item[]) {
  const totals = new Map<string, Material>();

  for (const x of items) {
    const name = x.name ?? x.nickname;
    const n = Number(x.num ?? x.amount);

    if (!name || !Number.isFinite(n) || n <= 0) {
      continue;
    }
    const current = totals.get(name);

    if (current) {
      current.num += n;
    } else {
      totals.set(name, { name, icon: x.icon ?? x.img ?? '', num: n });
    }
  }

  return [...totals.values()];
}
const clean = (s: string) => plainText(s.replace(/<\/?(?:span|strong|em|b|i)\b[^>]*>/gi, '')).replace(/ *[：:] */g, ' ');

function stage(rows: Stage[], label: string, materials: Item[]) {
  const level = Number(/^(\d+)级/.exec(label)?.[1]);

  if (!level) {
    return;
  }
  const valid = sumMaterials(materials);

  if (valid.length) {
    rows.push({ level, materials: valid });
  }
}
// 原神百科把满级总量放在 1 级，后续各级是单次突破，不能相加。
function totals(stages: Stage[], items: Item[]) {
  return stages.find(x => x.level === 1)?.materials ?? sumMaterials(items);
}
export function legacyEquipment(html: string, sr: boolean): Details {
  let level = '',
    skill = '',
    stats: string[] = [];
  const items: Item[] = [];
  const stages: Stage[] = [];

  for (const match of html.matchAll(/data-data="([^"]+)"/g)) {
    let blocks;

    try {
      blocks = JSON.parse(decodeURIComponent(match[1]));
    } catch {
      continue;
    }
    if (!Array.isArray(blocks)) {
      continue;
    }
    for (const b of blocks) {
      const data = b.data;

      if (!data) {
        continue;
      }
      if (b.partKey === 'description' && !sr && typeof data.content === 'string' && !skill) {
        skill = clean(data.content);
      }
      if (b.partKey === 'main' && sr && typeof data.skill === 'string' && !skill) {
        skill = clean(data.skill);
      }
      if (b.partKey === 'value' && !level) {
        const rows = sr ? data.material : data.data;

        if (!Array.isArray(rows) || !rows.length) {
          continue;
        }
        const last = rows[rows.length - 1];

        level = String(last.name_ ?? last.name ?? '');
        if (sr) {
          stats = ['生命值 ' + last.life, '攻击力 ' + last.attack, '防御力 ' + last.defense].filter(x => !x.includes('undefined'));
        } else {
          stats = (last.basic ?? []).map((x: { value: string }) => clean(x.value)).filter(Boolean);
          for (const row of rows) {
            stage(stages, row.name_ ?? row.name, row.material ?? []);
            items.push(...(row.material ?? []));
          }
        }
      }
      if (sr && b.partKey === 'material') {
        for (const step of data.attr ?? []) {
          stage(stages, step.name_ ?? step.name, step.material ?? []);
          items.push(...(step.material ?? []));
        }
      }
    }
  }

  return { level, skill, stats, stages, materials: totals(stages, items) };
}
export function newEquipment(modules: Array<{ components: Array<{ component_id: string; data: string }> }>): Details {
  let level = '',
    skill = '',
    stats: string[] = [];
  const items: Item[] = [];
  const stages: Stage[] = [];

  for (const mod of modules) {
    for (const c of mod.components ?? []) {
      if (c.component_id === 'good_desc' && !skill) {
        skill = clean(JSON.parse(c.data).rich_text ?? '');
      }
      if (c.component_id !== 'equipment_growth_info' || level) {
        continue;
      }
      const rows = JSON.parse(c.data).list ?? [];
      const last = rows[rows.length - 1];

      if (!last) {
        continue;
      }
      level = last.tab_name ?? '';
      stats = clean((last.attr?.[0]?.value ?? []).join('\n'))
        .split('\n')
        .filter(Boolean);
      for (const row of rows) {
        stage(stages, row.tab_name, row.materials ?? []);
        items.push(...(row.materials ?? []));
      }
    }
  }

  return { level, skill, stats, stages, materials: totals(stages, items) };
}
function details(id: number, sr: boolean) {
  return cached('gear-v2-' + (sr ? 'sr' : 'gs') + '-' + id, 7 * 86400000, async () => {
    let data: Details;

    if (!sr && id >= 500000) {
      data = newEquipment((await modernPage(id)).modules);
    } else {
      const { content } = await request(sr ? 19 : 5, id);

      data = legacyEquipment((content.contents ?? []).map((x: { text: string }) => x.text).join('\n'), sr);
    }
    if (!data.skill && !data.stats.length) {
      throw Error('词条缺少装备数据');
    }

    return data;
  });
}
export async function lookupEquipment(text: string, custom: Alias[] = []) {
  const groups = miaoRouteRules.weaponWiki.exec(text)?.groups;
  const term = (groups?.weapon ?? groups?.lookup ?? '').trim();

  if (!term) {
    return '请输入装备名称。';
  }
  const sr = text.includes('星铁') || text.includes('光锥');
  const set = /圣遗物|套装/.test(text);

  if (sr && set) {
    return '圣遗物套装查询仅支持原神。';
  }
  const [weaponRows, setRows]: [Entry[], Entry[]] = await Promise.all([set ? [] : catalog(sr ? 19 : 5), sr || (!set && !groups?.lookup) ? [] : catalog(218)]);
  const game: 'gs' | 'sr' = sr ? 'sr' : 'gs';
  const targets = equipmentNames(game, term, '', custom);

  if (!set && targets.length > 1) {
    return '该简称对应多件装备，请使用全名 ' + targets.join('、');
  }
  const candidates = selectEquipment([...weaponRows, ...setRows], term, game, custom);

  if (!candidates.length) {
    return '目录中没有匹配的装备。请使用完整名称，或试试 /喵喵查看装备 魔女';
  }
  if (candidates.length > 1) {
    return (
      '请指定装备全名，例如 ' +
      candidates
        .slice(0, 5)
        .map(x => x.name)
        .join('、')
    );
  }
  const entry = candidates[0];
  const artifact = setRows.includes(entry);
  const info = artifact ? null : await details(entry.id, sr).catch(() => null);
  const parts = artifact ? await pieces(entry.id).catch(() => null) : null;
  const type = artifact ? '圣遗物套装' : sr ? '光锥' : '武器';

  return { game, type, name: entry.name, icon: entry.icon, tags: entry.tags, info, parts: parts ?? [], effects: entry.effects ?? [] };
}
// 原神各星级在 20、40、50、60、70、80 级的突破摩拉，单位千。
const weaponFees = [
  [0, 5, 5, 10],
  [5, 5, 10, 15],
  [5, 10, 15, 20, 25, 30],
  [5, 15, 20, 30, 35, 45],
  [10, 20, 30, 45, 55, 65]
];

export function equipmentMax(data: Equipment) {
  return data.game === 'sr' ? 80 : data.tags.some(tag => tag === '一星' || tag === '二星') ? 70 : 90;
}
export function equipmentPlan(data: Equipment, levels: string) {
  const sr = data.game === 'sr';
  const max = equipmentMax(data);
  const thresholds = sr ? [20, 30, 40, 50, 60, 70] : [20, 40, 50, 60, 70, 80].filter(x => x < max);
  const parts = levels.trim() ? levels.trim().split(/(?:\s*[至到]\s*|[，,\s]+)/) : [String(max)];

  if (parts.some(x => !/^\d+\+?$/.test(x) || (x.endsWith('+') && !thresholds.includes(Number.parseInt(x))))) {
    return '请核对等级，仅突破临界等级可标注 +。';
  }
  const promoted = parts.length === 2 && parts[0].endsWith('+'),
    promote = parts.at(-1)?.endsWith('+');
  const nums = parts.map(x => Number.parseInt(x));
  const [from, to] = nums.length === 1 ? [1, nums[0]] : nums;

  if (parts.length > 2 || !Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > max || from > to || (from === to && (!promote || promoted))) {
    return '请填写递增的等级，范围为 1～' + max + '，例如 40到' + max + '。';
  }
  const rarity = (max === 70 ? ['一星', '二星'] : ['三星', '四星', '五星']).findIndex(x => data.tags.includes(x));

  if (rarity < 0) {
    return '请核对装备星级，支持原神一至五星武器和星铁三至五星光锥。';
  }
  const caps = thresholds.filter(n => (from < n || (from === n && !promoted)) && (n < to || (n === to && promote)));
  const costs: Material[] = [];

  for (const level of caps) {
    const rows = data.info?.stages.filter(x => x.level === level) ?? [];

    if (rows.length !== 1 || rows[0].materials.length < (sr && level === 20 ? 2 : 3)) {
      return '百科缺少完整的 ' + level + ' 级突破材料，暂时无法汇总。';
    }
    costs.push(...rows[0].materials);
  }
  const exp = (max === 70 ? lowWeaponExp : growthExp[data.game].gear)[rarity].slice(from - 1, to - 1).reduce((a, b) => a + b, 0);

  const cost = weaponFees[max === 70 ? rarity : rarity + 2];
  const mora = sr ? undefined : Math.floor(exp / 10) + caps.reduce((sum, cap) => sum + 1000 * cost[thresholds.indexOf(cap)], 0);
  const ore = sr ? undefined : Math.ceil(exp / 10000);

  return { from, to, exp, mora, ore, caps, materials: sumMaterials(costs), ...(promoted ? { promoted: true } : {}), ...(promote ? { promote: true } : {}) };
}
export type EquipmentPlan = Exclude<ReturnType<typeof equipmentPlan>, string>;
export type Equipment = Exclude<Awaited<ReturnType<typeof lookupEquipment>>, string>;
