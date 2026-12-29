// 仅读取用户指定的本地 JSON，不加载 Yunzai 插件或执行其脚本。
import { readFile, lstat } from 'node:fs/promises';
import { join } from 'node:path';
export async function jsonFile(path) {
  const info = await lstat(path);
  if (!info.isFile() || info.size > 16 * 1024 * 1024) throw Error('需要不超过 16 MiB 的常规 JSON 文件');
  return JSON.parse(await readFile(path, 'utf8'));
}
const elements = { pyro: '火', cryo: '冰', hydro: '水', electro: '雷', anemo: '风', geo: '岩', dendro: '草' };
const props = {
  hpPlus: '生命值',
  atkPlus: '攻击力',
  defPlus: '防御力',
  hp: '生命值百分比',
  atk: '攻击力百分比',
  def: '防御力百分比',
  mastery: '元素精通',
  cpct: '暴击率',
  cdmg: '暴击伤害',
  heal: '治疗加成',
  recharge: '元素充能效率',
  phy: '物理伤害加成',
  ...Object.fromEntries(Object.entries(elements).map(([k, v]) => [k, v + '元素伤害加成']))
};
const flat = new Set(['生命值', '攻击力', '防御力', '元素精通']);
const round = n => Math.round(n * 100) / 100;
function number(input, min = 0, max = 1e9) {
  const n = Number(input);
  if ((typeof input !== 'string' && typeof input !== 'number') || String(input).trim() === '' || !Number.isFinite(n) || n < min || n > max)
    throw Error('缺失或异常的等级、时间或属性值');
  return n;
}
function integer(input, min, max) {
  const n = number(input, min, max);
  if (!Number.isInteger(n)) throw Error('等级或编号需要整数');
  return n;
}
function segment(name) {
  if (typeof name !== 'string' || !name || name.length > 80 || /[\\/\0]/.test(name) || name === '.' || name === '..') throw Error('角色或装备路径异常');
  return name;
}
function read(table, key) {
  if (!table || !Object.hasOwn(table, key)) throw Error('缺少映射 ' + String(key).slice(0, 40));
  return table[key];
}
function interpolate(table, level, promote, index) {
  const levels = [1, 20, 40, 50, 60, 70, 80, 90];
  const low = levels[promote],
    high = levels[promote + 1];
  if (level < low || level > high) throw Error('等级与突破阶段不符');
  const value = k => number(index === undefined ? read(table, k) : read(table, k)[index]);
  const start = value(promote ? low + '+' : low);
  return start + ((value(high) - start) * (level - low)) / (high - low);
}
export async function localArt(plugins, avatar) {
  const root = join(plugins, 'miao-plugin/resources/meta-gs');
  async function image(...parts) {
    const path = join(root, ...parts.map(segment));
    try {
      const info = await lstat(path);
      if (!info.isFile() || info.size > 4 * 1024 * 1024) return '';
      const bytes = await readFile(path);
      return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' ? 'data:image/webp;base64,' + bytes.toString('base64') : '';
    } catch {
      return '';
    }
  }
  avatar.icon = await image('character', avatar.name, 'imgs', 'face.webp');
  if (avatar.weapon?.name) {
    for (const type of ['polearm', 'sword', 'claymore', 'catalyst', 'bow']) {
      avatar.weapon.icon = await image('weapon', type, avatar.weapon.name, 'icon.webp');
      if (avatar.weapon.icon) break;
    }
  }
  for (const a of avatar.artifacts) if (a.setName) a.icon = await image('artifact', 'imgs', a.setName, a.pos + '.webp');
}

export async function legacyConverter(plugins) {
  const meta = join(plugins, 'panel-plugin/resources/meta');
  const root = join(plugins, 'miao-plugin/resources/meta-gs');
  const [attr, mains, sets, icons] = await Promise.all(
    ['attr_map', 'dataRelicMain', 'dataRelicSet', 'WeaponID_To_IconName'].map(n => jsonFile(join(meta, n + '.json')))
  );
  const cache = new Map();
  const data = async (...parts) => {
    const path = join(root, ...parts.map(segment), 'data.json');
    if (!cache.has(path)) cache.set(path, jsonFile(path));
    return cache.get(path);
  };
  async function convert(a, id, stamp) {
    const ch = await data('character', a.name);
    if (Number(ch.id) !== Number(id)) throw Error('角色 ID 与名称不一致');
    const w = await data('weapon', ch.weapon, a.weapon?.name);
    const level = integer(a.level, 1, 90),
      promote = integer(a.promote ?? 0, 0, 6);
    const wl = integer(a.weapon.level, 1, 90),
      wp = integer(a.weapon.promote ?? 0, 0, 6);
    const elem = a.elem ?? ch.elem;
    const main = interpolate(w.attr.atk, wl, wp);
    const baseProp = {};
    const fightProp = { 生命值: 0, 攻击力: 0, 防御力: 0, 暴击率: 5, 暴击伤害: 50, 元素充能效率: 100, 元素精通: 0, 治疗加成: 0, 物理伤害加成: 0 };
    for (const e of Object.values(elements)) fightProp[e + '元素伤害加成'] = 0;
    function add(name, value) {
      const prop = name.replace('百分比', '');
      if (!Object.hasOwn(fightProp, prop)) throw Error('未知属性 ' + name);
      fightProp[prop] += name.endsWith('百分比') ? (read(baseProp, prop) * value) / 100 : value;
      return { prop, value: String(round(value)) + (flat.has(name) ? '' : '%') };
    }
    function apply(key, value) {
      const k = key === 'dmg' ? elem : String(key).replace(/Pct$/, '');
      return add(read(props, k), number(value));
    }
    const attrData = ch.attr;
    for (const [i, n] of ['生命值', '攻击力', '防御力'].entries()) {
      baseProp[n] = interpolate(attrData.details, level, promote, i) + (i === 1 ? main : 0);
      fightProp[n] = baseProp[n];
    }
    if (attrData.keys[3]) apply(attrData.keys[3], interpolate(attrData.details, level, promote, 3));
    const weapon = { id: w.id, rarity: w.star, name: w.name, level: wl, affix: integer(a.weapon.affix ?? 1, 1, 5), main: round(main), icon: icons[w.id] ?? '' };
    if (w.attr.bonusKey) weapon.sub = apply(w.attr.bonusKey, interpolate(w.attr.bonusData, wl, wp));
    const relics = [],
      relicSet = Object.create(null);
    for (const [slot, r] of Object.entries(a.artis ?? {})) {
      if (!r || !Object.keys(r).length) continue;
      const pos = integer(slot.replace(/^arti/, ''), 1, 5);
      if (relics.some(x => x.pos === pos)) throw Error('重复圣遗物部位');
      const rarity = integer(r.star ?? 5, 1, 5),
        lv = integer(r.level, 0, 20);
      const setName = r.set || read(sets, r.name);
      const key = r.main?.key ?? read(attr, r.mainId);
      const value = r.main?.value ?? read(read(read(mains, key), rarity), lv);
      const totals = new Map();
      for (const part of r.attrIds?.length ? r.attrIds.map(n => read(attr, n)) : Object.values(r.attrs ?? {})) {
        if (!part?.key) {
          if (r.attrIds?.length) throw Error('词条编号异常');
          continue;
        }
        totals.set(part.key, (totals.get(part.key) ?? 0) + number(part.value));
      }
      if (totals.size > 4) throw Error('圣遗物副词条超过四项');
      relics.push({
        pos,
        name: r.name,
        rarity,
        setName,
        level: lv,
        main: apply(key, value),
        sub: Array.from(totals, ([k, v]) => apply(k, v)),
        icon: 'UI_RelicIcon_' + read(sets, setName) + '_' + [0, 4, 2, 5, 1, 3][pos]
      });
      relicSet[setName] = (relicSet[setName] ?? 0) + 1;
    }
    for (const [name, count] of Object.entries(relicSet)) {
      const effect = sets[sets[name]];
      if (count >= 2 && Array.isArray(effect)) add(effect[0], number(effect[1]));
    }
    const skills = {},
      cons = integer(a.cons ?? 0, 0, 6);
    for (const k of ['a', 'e', 'q']) {
      const t = a.talent?.[k];
      if (t == null) continue;
      const originLvl = integer(t.original ?? t, 1, 15);
      const extra = ch.talentCons?.[k] > 0 && cons >= ch.talentCons[k];
      skills[k] = { level: originLvl + (extra ? 3 : 0), originLvl, style: extra ? 'extra' : '' };
    }
    for (const obj of [fightProp, baseProp]) for (const k in obj) obj[k] = round(obj[k]);
    return {
      id: ch.id,
      rarity: ch.star,
      name: ch.name,
      slogan: ch.title,
      element: read(elements, elem),
      cons,
      level,
      fetter: integer(a.fetter ?? 0, 0, 10),
      weapon,
      relics,
      relicSet,
      skills,
      baseProp,
      fightProp,
      time: Math.floor(number(a._time ?? stamp, 0, 1e14) / 1000)
    };
  }
  return async input => {
    const stamp = input._profile ?? 0;
    const entries = Object.entries(input.avatars ?? {});
    if (!entries.length || entries.length > 300) throw Error('需要有效的原神面板');
    const avatars = [];
    for (const [key, a] of entries) avatars.push(await convert(a, a.id ?? key, stamp));
    return { avatars, next: Math.floor(number(stamp, 0, 1e14) / 1000) };
  };
}
