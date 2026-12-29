import { setEffects, miyabiBuffs } from './zzzCombat';
import { agentName } from './zzzNames';
import { groups, skillPage, type loadAgent } from './zzzSkill';

export type AgentRow = { id: string; name: string; full: string; level: string; rank: string; camp: string; profession: string; chosen: boolean };
type Stat = { rolls?: number; id?: string; base?: string; name: string; value: string };
export type Panel = AgentRow & {
  properties: Stat[];
  weapon: { id?: number; name: string; level: string; star: string; stats: Stat[] } | null;
  skills: { type: string; level: string }[];
  disks: { setId?: number; rarity?: string; name: string; slot: string; level: string; main: Stat[]; subs: Stat[] }[];
};
export type PanelSource = { rows: AgentRow[]; current: () => Promise<boolean>; detail: (id: string) => Promise<Panel> };
export function resolveAgent(rows: AgentRow[], name: string) {
  const target = agentName(name);
  const matches = rows.filter(x => x.id === name || [x.name, x.full].some(s => s && agentName(s) === target));

  return matches.length === 1 ? matches[0] : undefined;
}
export function panelSkills(panel: Panel) {
  return ['0', '2', '6', '1', '3', '5'].map((type, i) => ({ name: groups[i], level: panel.skills.find(x => x.type === type)?.level ?? '' }));
}
type AgentData = NonNullable<Awaited<ReturnType<typeof loadAgent>>>;
export function defenseScenario(panel: Panel, kind: string, ignore = 0, resist = 0) {
  if (!['弱点伤害', '失衡伤害', '满层伤害'].includes(kind)) {
    return { factor: 1, info: '' };
  }
  const level = Number(panel.level);
  const raw = (key: string) => panel.properties.find(x => x.name === key)?.value.trim();
  const ratio = raw('穿透率') ?? '0%',
    flat = raw('穿透值') ?? '0';

  if (!Number.isInteger(level) || level < 1 || level > 60 || !/^\d+(\.\d+)?%$/.test(ratio) || !/^\d+(\.\d+)?$/.test(flat)) {
    return { factor: 0, info: '等级或穿透参数异常' };
  }
  const base = Math.floor(0.1551 * level ** 2 + 3.141 * level + 47.2039);
  const def = Math.max(
    0,
    base * (1 - ignore) * (1 - parseFloat(ratio) / 100 - (kind === '满层伤害' && panel.id === '1191' && panel.rank === '6' ? 0.2 : 0)) - Number(flat)
  );
  const defense = base / (base + def),
    stun = kind === '失衡伤害' ? 1.5 : 1;

  return {
    factor: defense * (1.2 + resist) * stun,
    info: '同级目标 · 抗性 −20% · 失衡倍率 ×' + stun + ' · 穿透 ' + ratio + ' / ' + flat + ' · 基础防御系数 ' + defense.toFixed(3)
  };
}
// 艾莲普通形态，假定同属性或同阵营队友、风暴潮及已解锁的战斗效果全部满足。
export function ellenBuffs(panel: Panel) {
  const rank = Number(panel.rank),
    core = panelSkills(panel)[5].level;
  const ice = panel.properties.find(x => /^(冰属性伤害加成|冰属性伤害提升|冰伤加成)$/.test(x.name))?.value;
  const visitor = panel.weapon?.name === '深海访客';
  const phase = Number(panel.weapon?.star);

  if (
    panel.id !== '1191' ||
    !/^[0-6]$/.test(panel.rank) ||
    !/^[0-6]$/.test(core) ||
    !ice ||
    !/^\d+(?:\.\d+)?%$/.test(ice) ||
    (visitor && (!Number.isInteger(phase) || phase < 1 || phase > 5))
  ) {
    return null;
  }
  const engine = visitor ? [25, 31.5, 38, 44.5, 50][phase - 1] : 0;
  const crit = (rank >= 1 ? 12 : 0) + (visitor ? 15 + phase * 5 : 0);
  const passive = [50, 58.3, 66.6, 75, 83.3, 91.6, 100][Number(core)];
  const info = [
    '风暴潮 10 层 · 面板冰伤 ' + ice + ' · 核心暴伤 +' + passive + '%',
    visitor ? '深海访客 ' + phase + ' 星双触发 · 冰伤 +' + engine + '%' : '未计音擎被动',
    '战斗暴击 +' + crit + '%',
    rank >= 2 ? '强化特殊技暴伤 +60%' : '',
    rank === 6 ? '穿透 +20% · 盛宴蓄力 +250%' : ''
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    info,
    crit: crit / 100,
    forHit(title: string, label: string) {
      const charge = title.includes('冰渊潜袭') && label.includes('蓄力剪击');
      const extra = charge || title.includes('急冻修剪法') ? passive / 100 : rank >= 2 && title.startsWith('强化特殊技') ? 0.6 : 0;

      return { extra, ignore: 0, resist: 0, boost: 1 + (parseFloat(ice) + 30 + engine + (charge && rank === 6 ? 250 : 0)) / 100 };
    }
  };
}
export function fullBuffs(panel: Panel) {
  const agent = panel.id === '1091' ? miyabiBuffs(panel) : ellenBuffs(panel);
  const set = setEffects(panel);

  if (!agent || !set) {
    return null;
  }

  return {
    info: [agent.info, set.info].filter(Boolean).join(' · '),
    crit: agent.crit + set.crit,
    attack: set.attack,
    forHit(title: string, label: string) {
      const x = agent.forHit(title, label);

      return { ...x, extra: x.extra + set.cd, boost: x.boost + set.boost(title) };
    }
  };
}
export function estimate(panel: Panel, agent: AgentData | null, kind = '伤害') {
  const result: { section: string; title: string; label: string; rate: string; base: number; crit: number; mean: number }[] = [];
  const stat = (name: string) => panel.properties.find(p => p.name === name)?.value.trim() ?? '';
  const attack = stat('攻击力').replace(/,/g, ''),
    chance = stat('暴击率'),
    bonus = stat('暴击伤害');
  const percent = /^\d+(?:\.\d+)?%$/;

  if (!agent || String(agent.data.id) !== panel.id) {
    return { result, reason: '缺少该代理人的技能倍率资料' };
  }
  if (panel.profession === '6' || stat('贯穿力')) {
    return { result, reason: '命破代理人需使用专属贯穿伤害公式' };
  }
  if (!/^\d+(?:\.\d+)?$/.test(attack) || Number(attack) <= 0 || !percent.test(chance) || !percent.test(bonus)) {
    return { result, reason: '缺少攻击力、暴击率或暴击伤害' };
  }
  const scenario = defenseScenario(panel, kind);

  if (!scenario.factor) {
    return { result, reason: scenario.info };
  }
  const buffs = kind === '满层伤害' ? fullBuffs(panel) : null;

  if (kind === '满层伤害' && !buffs) {
    return { result, reason: !['1191', '1091'].includes(panel.id) ? '当前支持艾莲与星见雅普通形态' : '请核对冰伤、影画、技能、音擎星级和四件套所需属性' };
  }
  const cr = Math.min(1, parseFloat(chance) / 100 + (buffs?.crit ?? 0)),
    cd = parseFloat(bonus) / 100;
  const lv = panelSkills(panel).map(s => Number(s.level));
  const skipped: string[] = [];

  for (let i = 0; i < 5; i++) {
    if (!Number.isInteger(lv[i]) || lv[i] < 1 || lv[i] > 16) {
      skipped.push(groups[i]);
      continue;
    }
    const part = skillPage(agent.data, lv, false, i + 1);

    for (const item of part.items) {
      if (buffs && !item.body.includes(panel.id === '1091' ? '烈霜伤害' : '冰属性伤害')) {
        continue;
      }
      for (const r of item.rates) {
        if (!r.label.endsWith('伤害倍率') || !percent.test(r.value) || /异常|贯穿|生命值|防御力/.test(r.label)) {
          continue;
        }
        if (buffs && (r.label.includes('回旋斩击') || (panel.id === '1091' && item.title.includes('风花') && /^[一二]段/.test(r.label)))) {
          continue;
        }
        const effect = buffs?.forHit(item.title, r.label);
        const critDamage = cd + (effect?.extra ?? 0);
        const factor = effect && (effect.ignore || effect.resist) ? defenseScenario(panel, kind, effect.ignore, effect.resist).factor : scenario.factor;
        const base = (((Number(attack) + (buffs?.attack ?? 0)) * parseFloat(r.value)) / 100) * factor * (effect?.boost ?? 1);

        result.push({
          section: part.section + ' · ' + part.level,
          title: item.title,
          label: r.label,
          rate: r.value,
          base: Math.round(base),
          crit: Math.round(base * (1 + critDamage)),
          mean: Math.round(base * (1 + cr * critDamage))
        });
      }
    }
  }

  return { result, reason: !result.length ? '暂无可直接换算的单项伤害倍率' : skipped.length ? '缺少等级 · ' + skipped.join('、') : '' };
}
export function slicePage<T>(items: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.max(1, Math.min(pages, page || 1));

  return { page: current, pages, items: items.slice((current - 1) * size, current * size) };
}
