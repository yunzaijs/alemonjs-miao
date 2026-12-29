import { srTableName } from './srNames';
/**
 * 星穹铁道角色数据加载 — 可选图标由素材包提供
 */
import { SR_CHARACTER_DATA, trailblazerForms } from '@src/assets/sr/character/index.js';
import { artwork, resolveIcon } from './materials.js';
import { ELEMENT_ICONS, PATH_ICONS } from '@src/assets/sr/img/index.js';
import ITEMS_DATA from '@src/assets/sr/items/index.js';

// ─── 数据类型 ────────────────────────────────────────

export interface SrBaseAttr {
  name: string;
  key: string;
  num: number | string;
}

export interface SrSkillData {
  id: string;
  name: string;
  type_text: string;
  simple_desc: string;
  max_level: number;
  icon: string;
}

export interface SrEidolon {
  id: string;
  name: string;
  effect: string;
  icon: string;
}

export interface SrMaterial {
  id: string;
  name: string;
  num: number;
  rarity: number;
  icon: string;
}

export interface SrCharacterData {
  id: string;
  name: string;
  rarity: number;
  element: string;
  path: string;
  desc: string;
  sp: number;
  cncv: string;
  jpcv: string;
  portrait: string;
  baseAttr: SrBaseAttr[];
  skills: SrSkillData[];
  eidolons: SrEidolon[];
  materials: SrMaterial[];
}

// ─── 属性名映射 ─────────────────────────────────────

const BASE_ATTR_NAMES: Record<string, string> = {
  atk: '攻击力',
  hp: '生命值',
  def: '防御力',
  speed: '速度',
  cpct: '暴击率',
  cdmg: '暴击伤害',
  aggro: '嘲讽'
};

// ─── 主加载函数 ──────────────────────────────────────

export function rawSrCharacter(name: string) {
  if (Object.hasOwn(trailblazerForms, name)) {
    return trailblazerForms[name];
  }

  return SR_CHARACTER_DATA[name] ?? SR_CHARACTER_DATA[srTableName(name).replace(/Pro$/, '')];
}
export function loadSrCharacter(name: string): SrCharacterData | null {
  const raw = rawSrCharacter(name);

  if (!raw) {
    return null;
  }

  // 基础属性
  const resource = String(raw.id) === '1511' ? '愿力' : String(raw.id) === '1506' ? '隐藏分' : '能量';
  const baseAttr: SrBaseAttr[] = [{ key: 'sp', name: resource, num: raw.sp ?? 0 }];

  if (raw.baseAttr) {
    for (const [key, val] of Object.entries(raw.baseAttr)) {
      baseAttr.push({
        key,
        name: BASE_ATTR_NAMES[key] ?? key,
        num: Math.floor(Number(val))
      });
    }
  }

  // 技能
  const skills: SrSkillData[] = [];

  if (raw.skillsData && typeof raw.skillsData === 'object') {
    for (const [, val] of Object.entries(raw.skillsData)) {
      const sd = val as Record<string, any>;

      // 客户端内部连携占位项没有可培养的行迹。
      if (sd.type_text === 'dev_连携') {
        continue;
      }
      skills.push({
        id: sd.id,
        name: sd.name,
        type_text: sd.type_text ?? '',
        simple_desc: typeof sd.simple_desc === 'string' && sd.simple_desc.trim() ? sd.simple_desc : (sd.desc ?? ''),
        max_level: sd.max_level ?? 1,
        icon: artwork('sr', 'talent', name, sd.name) ?? resolveIcon(sd.icon ?? '')
      });
    }
  }

  // 星魂
  const eidolons: SrEidolon[] = [];

  if (Array.isArray(raw.eidolons)) {
    for (const e of raw.eidolons) {
      eidolons.push({
        id: e.id,
        name: e.name,
        effect: e.effect ?? '',
        icon: artwork('sr', 'cons', name, e.name) ?? resolveIcon(e.icon ?? '')
      });
    }
  }

  // 材料（合并所有升级阶段）
  const materialMap = new Map<string, { num: number }>();

  if (Array.isArray(raw.materials)) {
    for (const group of raw.materials) {
      if (!Array.isArray(group)) {
        continue;
      }
      for (const m of group) {
        const existing = materialMap.get(String(m.id));

        if (existing) {
          existing.num += m.num;
        } else {
          materialMap.set(String(m.id), { num: m.num });
        }
      }
    }
  }

  const materials: SrMaterial[] = [];

  for (const [id, { num }] of materialMap) {
    const item = (ITEMS_DATA as Record<string, any>)[id];

    if (!item) {
      continue;
    }
    materials.push({
      id,
      name: item.name,
      num,
      rarity: item.rarity ?? 3,
      icon: artwork('sr', 'item', item.name) ?? resolveIcon(item.icon ?? '')
    });
  }
  // 按稀有度降序
  materials.sort((a, b) => b.rarity - a.rarity);

  return {
    id: raw.id ?? '',
    name: raw.name ?? name,
    rarity: raw.rarity ?? 4,
    element: raw.element ?? '',
    path: raw.path ?? '',
    desc: raw.desc ?? '',
    sp: raw.sp ?? 0,
    cncv: raw.cncv ?? '',
    jpcv: raw.jpcv ?? '',
    portrait: '',
    baseAttr,
    skills,
    eidolons,
    materials
  };
}

/** 获取属性图标 URL */
export function srElementIcon(element: string): string {
  return ELEMENT_ICONS[element] ?? '';
}

/** 获取命途图标 URL */
export function srPathIcon(pathName: string): string {
  return PATH_ICONS[pathName] ?? '';
}
