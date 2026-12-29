import { equipmentNames } from './equipmentAlias.js';
import type { Alias } from './roleAlias.js';
import cones from '@src/assets/sr/cones.json';
import type { ProfileAvatar } from './enka.js';
import { gearSpec } from './gearSpec.js';
import { loadSrCharacter } from './srData.js';
type Weapon = NonNullable<ProfileAvatar['weapon']>;
const lookup = (name: string) => cones.find(c => c.name === name);
const limits = [20, 30, 40, 50, 60, 70, 80];

export function parseCone(token: string, actor: ProfileAvatar, custom: Alias[] = []) {
  const spec = gearSpec(token, true);

  if (typeof spec === 'string') {
    return spec;
  }
  const { text, stage, rank } = spec;
  const current = text === '光锥' && (stage || rank);
  const hits = equipmentNames('sr', current ? (actor.weapon?.name ?? '') : text, actor.name, custom);

  if (hits.length > 1) {
    return '该简称对应多件装备，请使用全名 ' + hits.join('、');
  }
  if (!hits.length && text.endsWith('专武')) {
    return '没有找到对应专武，请使用装备全名。';
  }
  const cone = lookup(hits[0]);

  if (!cone) {
    return current || rank || stage || hits.length ? '缺少可靠的光锥数据，请核对图鉴全名。' : undefined;
  }
  const level = stage ? parseInt(stage, 10) : current ? (actor.weapon?.level ?? 80) : 80;
  const index = limits.findIndex(x => level <= x);
  const ascended = stage.endsWith('+');

  if (level < 1 || index < 0 || (ascended && (level !== limits[index] || level === 80))) {
    return '光锥等级为 1 至 80，仅 20 至 70 的整十等级可加 + 表示已晋阶。';
  }
  const promotion = current && !stage ? actor.weapon?.promotion : index + Number(ascended);

  return { name: cone.name, icon: '', level, rarity: cone.star, affix: rank || (current ? (actor.weapon?.affix ?? 1) : 1), promotion };
}
function details(w: Weapon) {
  const cone = lookup(w.name);
  const i = limits.findIndex(n => w.level <= n);

  if (!cone || i < 0 || !Number.isInteger(w.level) || w.level < 1 || !Number.isInteger(w.affix) || w.affix < 1 || w.affix > 5) {
    return;
  }
  const boundary = w.level === limits[i] && i < 6;
  const promotion = w.promotion ?? (boundary ? -1 : i);

  if (promotion !== i && !(boundary && promotion === i + 1)) {
    return;
  }
  const base = cone.attrs[promotion].map((v, k) => v + cone.growth[k] * (w.level - 1));
  const effects: Record<string, number> = {};

  for (const [key, row] of Object.entries(cone.effects)) {
    effects[key] = row[w.affix - 1];
  }

  return { base, effects, path: cone.path, title: w.name + ' Lv.' + w.level + (promotion > i ? '+' : '') + ' · 叠影' + w.affix };
}
const props: Record<string, [string, string]> = {
  cpct: ['crit_rate', '暴击率'],
  cdmg: ['crit_dmg', '暴击伤害'],
  stance: ['break_dmg', '击破特攻'],
  effPct: ['effect_hit', '效果命中'],
  effDef: ['effect_res', '效果抵抗'],
  recharge: ['sp_rate', '能量恢复效率'],
  heal: ['heal_rate', '治疗量加成']
};

export function coneDelta(actor: ProfileAvatar, right?: Weapon) {
  const left = actor.weapon && details(actor.weapon);
  const next = right && details(right);

  if (!left || !next || !actor.combat) {
    return '缺少光锥等级、晋阶或叠影信息，请更新展示柜。';
  }
  const path = loadSrCharacter(actor.name)?.path;

  if (!path) {
    return '缺少角色命途资料。';
  }
  if (next.path !== path) {
    return '请选择' + path + '命途的光锥。';
  }
  const old = left.path === path ? left.effects : {};
  const diff = (key: string) => (next.effects[key] ?? 0) - (old[key] ?? 0);
  const combat = { ...actor.combat };
  const lines: { key: string; name: string; value: string }[] = [];
  const flat = (actor.artifacts ?? []).flatMap(a => [{ key: a.mainKey, value: a.mainValue }, ...a.subStats]);

  for (const [i, key] of ['hp', 'atk', 'def'].entries()) {
    const before = combat[key + 'Base'];
    const change = next.base[i] - left.base[i];
    const base = before + change;

    if (!(before > 0 && base > 0 && Number.isFinite(combat[key]))) {
      return '缺少生命、攻击或防御的基础值，请更新展示柜。';
    }
    const fixed = flat.filter(s => s.key === key && !s.value.endsWith('%')).reduce((n, s) => n + Number.parseFloat(s.value), 0);
    const delta = (change * (combat[key] - fixed)) / before + (base * diff(key + 'Pct')) / 100;

    if (!Number.isFinite(delta)) {
      return '遗器固定属性不完整。';
    }
    combat[key + 'Base'] = base;
    lines.push({ key, name: ['生命值', '攻击力', '防御力'][i], value: String(delta) });
  }
  for (const [prop, [key, name]] of Object.entries(props)) {
    if (diff(prop)) {
      lines.push({ key, name, value: diff(prop) + '%' });
    }
  }
  const speed = diff('speed') + diff('speedBase');

  if (speed || diff('speedPct')) {
    if (!combat.spdBase) {
      return '缺少基础速度。';
    }
    lines.push({ key: 'spd', name: '速度', value: String(speed + (combat.spdBase * diff('speedPct')) / 100) });
  }

  return { combat, lines, before: left.title, after: next.title };
}
