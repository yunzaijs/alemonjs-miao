/**
 * Enka Network / Mihomo API 适配器
 * 原神: https://enka.network/api/uid/{uid}
 * 星铁: https://api.mihomo.me/sr_info/{uid}
 */
import { integer, validStats, validPiece } from './profileValidation';
import { loadPublic, requestProfile, type ProfilePolicy } from './profileCache';
import { profileSource } from './profileSource';
import weapons from '@src/assets/gs/weapons.json';
import { tables } from './damageTables';
import { getCharacterFace } from '@src/assets/character/index.js';
import { FIGHT_PROP_MAP, getCharacterMeta } from './characters';

// ─── 圣遗物/遗器子属性 ──────────────────────────────

export interface ArtifactSubstat {
  key: string;
  name: string;
  value: string;
}

export interface ArtifactData {
  pos: number; // 原神 1–5，星铁 1–4 遗器、5–6 位面饰品。
  setId?: number;
  name: string;
  setName: string;
  icon: string;
  rarity: number;
  level: number;
  mainKey: string;
  mainName: string;
  mainValue: string;
  subStats: ArtifactSubstat[];
}

// ─── 天赋 ────────────────────────────────────────────

export interface TalentData {
  a: number; // 普攻
  e: number; // 元素战技
  q: number; // 元素爆发
}

// ─── 属性面板 ────────────────────────────────────────

export interface StatEntry {
  name: string;
  key: string;
  value: string;
  base?: string;
  plus?: string;
}

// ─── 统一面板角色数据结构 ────────────────────────────

export interface ProfileAvatar {
  id: number;
  name: string;
  abbr: string;
  element: string;
  rarity: number;
  level: number;
  cons: number;
  fetter: number;
  icon: string;
  sideIcon: string;
  weapon?: {
    id?: number;
    stats?: ArtifactSubstat[];
    name: string;
    icon: string;
    level: number;
    rarity: number;
    affix: number;
    promotion?: number;
  };
  talent?: TalentData;
  stats?: StatEntry[];
  combat?: Record<string, number>;
  passiveLevel?: number;
  elationLevel?: number;
  alternateElationLevel?: number;
  enhanced?: boolean;
  thornsTrace?: boolean;
  healingTrace?: boolean;
  aventurine?: { leverage: boolean; bingo: boolean; hot: boolean };
  ghostLoad?: boolean;
  loomTrace?: boolean;
  bearingTrace?: boolean;
  aidTraces?: { spark: boolean; ignite: boolean; army: boolean; command: boolean; ward: boolean; arrival: boolean };
  studyTraces?: string[];
  memoSkill?: number;
  memoTalent?: number;
  stormTrace?: boolean;
  musicianSkill?: number;
  musicianTalent?: number;
  destructionTraces?: string[];
  nihilityTraces?: string[];
  iceTraces?: string[];
  guardTrace?: boolean;
  fightingSpirit?: boolean;
  plumTrace?: boolean;
  harmonyTraces?: { solo: boolean; toughness: boolean };
  fireModules?: { core: boolean; armor: boolean; shift: boolean };
  inductionTrace?: boolean;
  feixiaoTrace?: boolean;
  topazTrace?: boolean;
  tortureTrace?: boolean;
  quantumTrace?: boolean;
  promoted?: boolean;
  ascension?: number;
  artifacts?: ArtifactData[];
}

export interface ProfileData {
  uid: string;
  nickname: string;
  level: number;
  signature: string;
  avatars: ProfileAvatar[];
  updateTime: string;
  servName?: string;
  ttl?: number;
  cached?: boolean;
  stale?: boolean;
}

// ─── Enka 原神 ──────────────────────────────────────

const weaponNames = new Map(weapons.map(w => [w.id, w.name]));
const ENKA_GS_URL = 'https://enka.network/api/uid';
const ENKA_GS_MIRROR = 'https://profile.microgg.cn/api/uid';

/** Enka 圣遗物位置 ID → pos 序号 */
const EQUIP_TYPE_POS: Record<string, number> = {
  EQUIP_BRACER: 1,
  EQUIP_NECKLACE: 2,
  EQUIP_SHOES: 3,
  EQUIP_RING: 4,
  EQUIP_DRESS: 5
};

/** Enka 属性 ID → 可读文本 */
export const ARTIFACT_PROP_NAME: Record<string, string> = {
  FIGHT_PROP_HP: '生命值',
  FIGHT_PROP_HP_PERCENT: '生命值',
  FIGHT_PROP_ATTACK: '攻击力',
  FIGHT_PROP_ATTACK_PERCENT: '攻击力',
  FIGHT_PROP_DEFENSE: '防御力',
  FIGHT_PROP_DEFENSE_PERCENT: '防御力',
  FIGHT_PROP_CRITICAL: '暴击率',
  FIGHT_PROP_CRITICAL_HURT: '暴击伤害',
  FIGHT_PROP_CHARGE_EFFICIENCY: '元素充能效率',
  FIGHT_PROP_ELEMENT_MASTERY: '元素精通',
  FIGHT_PROP_HEAL_ADD: '治疗加成',
  FIGHT_PROP_PHYSICAL_ADD_HURT: '物理伤害加成',
  FIGHT_PROP_FIRE_ADD_HURT: '火元素伤害加成',
  FIGHT_PROP_ELEC_ADD_HURT: '雷元素伤害加成',
  FIGHT_PROP_WATER_ADD_HURT: '水元素伤害加成',
  FIGHT_PROP_GRASS_ADD_HURT: '草元素伤害加成',
  FIGHT_PROP_WIND_ADD_HURT: '风元素伤害加成',
  FIGHT_PROP_ROCK_ADD_HURT: '岩元素伤害加成',
  FIGHT_PROP_ICE_ADD_HURT: '冰元素伤害加成'
};

/** Enka flat 圣遗物词条值已是最终形式（百分比不需 ×100） */
function fmtArtifactValue(propId: string, value: number): string {
  const isPercent = /_PERCENT|CRITICAL|CHARGE_EFFICIENCY|HEAL_ADD|_ADD_HURT/.test(propId);

  return isPercent ? `${value.toFixed(1)}%` : Math.floor(value).toString();
}

/** 从 fightPropMap 提取属性面板 */
export function extractStats(fightProps: Record<string, number>): StatEntry[] {
  const stats: StatEntry[] = [];
  const entries: [string, string][] = [
    ['2000', '1'],
    ['2001', '4'],
    ['2002', '7'],
    ['28', ''],
    ['20', ''],
    ['22', ''],
    ['23', '']
  ];

  for (const [totalKey, baseKey] of entries) {
    const prop = FIGHT_PROP_MAP[totalKey];

    if (!prop) {
      continue;
    }

    const total = fightProps[totalKey];

    if (!Number.isFinite(total)) {
      continue;
    }
    const entry: StatEntry = {
      name: prop.name,
      key: prop.key,
      value: prop.isPercent ? `${(total * 100).toFixed(1)}%` : Math.floor(total).toString()
    };

    if (baseKey && Number.isFinite(fightProps[baseKey])) {
      const base = fightProps[baseKey];
      const plus = total - base;

      entry.base = Math.floor(base).toString();
      entry.plus = Math.floor(plus).toString();
    }

    stats.push(entry);
  }

  // 元素伤害加成 (取最高)
  let maxDmg = 0;
  let maxDmgKey = '30';

  for (const key of ['30', '40', '41', '42', '43', '44', '45', '46']) {
    const val = fightProps[key] ?? 0;

    if (val > maxDmg) {
      maxDmg = val;
      maxDmgKey = key;
    }
  }

  if (maxDmg > 0) {
    const prop = FIGHT_PROP_MAP[maxDmgKey];

    if (prop) {
      stats.push({
        name: prop.name,
        key: prop.key,
        value: `${(maxDmg * 100).toFixed(1)}%`
      });
    }
  }

  return stats;
}

export function fetchEnkaGS(uid: string, policy: ProfilePolicy = {}): Promise<ProfileData | null> {
  const primary = profileSource('gs')?.base;
  const mirror = /^[1-5]\d{8}$/.test(uid) ? ENKA_GS_MIRROR : undefined;

  return loadPublic(uid, 'gs', primary, mirror, ENKA_GS_URL, readEnka, policy);
}

async function readEnka(uid: string, baseUrl: string, signal: AbortSignal): Promise<ProfileData | null> {
  const json = await requestProfile(`${baseUrl}/${uid}`, signal);

  if (json?.retcode !== undefined && json.retcode !== 0 && json.retcode !== '0') {
    return null;
  }
  if (!json?.playerInfo || typeof json.playerInfo !== 'object' || Array.isArray(json.playerInfo) || (json.uid !== undefined && String(json.uid) !== uid)) {
    return null;
  }
  if (json.avatarInfoList !== undefined && json.avatarInfoList !== null && !Array.isArray(json.avatarInfoList)) {
    return null;
  }

  const avatars: ProfileAvatar[] = [];

  if (json.avatarInfoList) {
    for (const av of json.avatarInfoList) {
      const avatarId = Number(av?.avatarId);

      if (!Number.isSafeInteger(avatarId) || avatarId <= 0) {
        return null;
      }
      // 部分服务只返回展示角色 ID，不能将缺少等级的摘要作为完整面板。
      const level = Number(av.propMap?.['4001']?.val);

      if (!integer(level, 1, 100) || !validStats(av.fightPropMap) || !validStats(av.skillLevelMap) || !integer(av.talentIdList?.length ?? 0, 0, 6)) {
        return null;
      }
      const meta = getCharacterMeta(avatarId);
      const consCount = av.talentIdList?.length ?? 0;
      const fetter = av.fetterInfo?.expLevel ?? 0;

      // 天赋等级
      let talent: TalentData | undefined;

      if (av.skillLevelMap) {
        const skillKeys = tables[avatarId]?.ids ?? Object.keys(av.skillLevelMap);
        const read = (index: number) => {
          const id = skillKeys[index];
          const base = Number(av.skillLevelMap[id] ?? 0);

          return base;
        };

        // 已收录的角色按技能 ID 匹配，避免数字键排序改变顺序。
        talent = {
          a: read(0),
          e: read(1),
          q: read(2)
        };
      }

      // 属性面板
      const combat: Record<string, number> = {};

      for (const [id, prop] of Object.entries(FIGHT_PROP_MAP)) {
        const raw = av.fightPropMap?.[id];

        if (typeof raw === 'number') {
          combat[prop.key] = raw;
        }
      }
      const stats = av.fightPropMap ? extractStats(av.fightPropMap) : undefined;

      // 装备解析: 武器 + 圣遗物
      let weapon: ProfileAvatar['weapon'] | undefined;
      const artifacts: ArtifactData[] = [];
      const slots = new Set<number>();

      if (av.equipList) {
        for (const equip of av.equipList) {
          if (!['ITEM_WEAPON', 'ITEM_RELIQUARY'].includes(equip.flat?.itemType)) {
            return null;
          }
          if (equip.flat?.itemType === 'ITEM_WEAPON') {
            if (weapon || !integer(equip.weapon?.level, 1, 100) || !integer(equip.flat.rankLevel, 1, 5)) {
              return null;
            }
            if (!integer(equip.itemId, 1, Number.MAX_SAFE_INTEGER)) {
              return null;
            }
            const affixMap = equip.weapon?.affixMap ?? {};
            const affixLevel = Object.values(affixMap)[0] as number | undefined;

            if (!integer(affixLevel ?? 0, 0, 4)) {
              return null;
            }
            weapon = {
              stats: Array.isArray(equip.flat.weaponStats)
                ? equip.flat.weaponStats.map((stat: { appendPropId: string; statValue: number }) => ({
                    key: stat.appendPropId,
                    name: ARTIFACT_PROP_NAME[stat.appendPropId] ?? stat.appendPropId,
                    value: fmtArtifactValue(stat.appendPropId, stat.statValue)
                  }))
                : undefined,
              id: Number(equip.itemId) || undefined,
              name: weaponNames.get(Number(equip.itemId)) ?? String(equip.flat.nameTextMapHash ?? ''),
              icon: `https://enka.network/ui/${equip.flat.icon}.png`,
              level: equip.weapon?.level ?? 1,
              rarity: equip.flat.rankLevel ?? 4,
              affix: (affixLevel ?? 0) + 1
            };
          } else if (equip.flat?.itemType === 'ITEM_RELIQUARY') {
            const pos = EQUIP_TYPE_POS[equip.flat.equipType ?? ''] ?? 0;
            const mainStat = equip.flat.reliquaryMainstat;

            if (!validPiece(true, pos, slots, equip.flat.rankLevel, equip.reliquary?.level - 1, mainStat, equip.flat.reliquarySubstats)) {
              return null;
            }
            const subStats: ArtifactSubstat[] = [];

            if (equip.flat.reliquarySubstats) {
              for (const sub of equip.flat.reliquarySubstats) {
                const propId = sub.appendPropId ?? '';

                subStats.push({
                  key: propId,
                  name: ARTIFACT_PROP_NAME[propId] ?? propId,
                  value: fmtArtifactValue(propId, sub.statValue ?? 0)
                });
              }
            }

            artifacts.push({
              pos,
              name: String(equip.flat.nameTextMapHash ?? ''),
              setName: String(equip.flat.setNameTextMapHash) === '1524173875' ? '炽烈的炎之魔女' : String(equip.flat.setNameTextMapHash ?? ''),
              icon: `https://enka.network/ui/${equip.flat.icon}.png`,
              rarity: equip.flat.rankLevel ?? 5,
              level: (equip.reliquary?.level ?? 1) - 1,
              mainKey: mainStat?.mainPropId ?? '',
              mainName: ARTIFACT_PROP_NAME[mainStat?.mainPropId ?? ''] ?? '',
              mainValue: fmtArtifactValue(mainStat?.mainPropId ?? '', mainStat?.statValue ?? 0),
              subStats
            });
          }
        }
      }

      avatars.push({
        id: avatarId,
        ascension: /^\d+$/.test(String(av.propMap?.['1002']?.val)) ? Number(av.propMap['1002'].val) : undefined,
        promoted: level > 70 || Number(av.propMap?.['1002']?.val) >= 4,
        name: meta.name,
        abbr: meta.abbr,
        element: meta.element,
        rarity: meta.rarity,
        level,
        cons: consCount,
        fetter,
        icon: getCharacterFace('gs', meta.name) ?? '',
        sideIcon: getCharacterFace('gs', meta.name) ?? '',
        weapon,
        talent,
        combat,
        stats,
        artifacts: artifacts.length > 0 ? artifacts : undefined
      });
    }
  }

  return {
    uid,
    nickname: json.playerInfo.nickname ?? '',
    level: json.playerInfo.level ?? 0,
    signature: json.playerInfo.signature ?? '',
    avatars,
    ttl: json.ttl,
    updateTime: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  };
}

// ─── Mihomo 星铁 ────────────────────────────────────

const MIHOMO_URL = 'https://api.mihomo.me/sr_info';

/** 星铁属性 key → 可读名 */
const SR_STAT_MAP: Record<string, string> = {
  hp: '生命值',
  atk: '攻击力',
  def: '防御力',
  spd: '速度',
  crit_rate: '暴击率',
  crit_dmg: '暴击伤害',
  break_dmg: '击破特攻',
  heal_rate: '治疗量加成',
  sp_rate: '能量恢复效率',
  joy: '欢愉度',
  elation: '欢愉度',
  effect_hit: '效果命中',
  effect_res: '效果抵抗'
};

export function fetchMihomoSR(uid: string, policy: ProfilePolicy = {}): Promise<ProfileData | null> {
  return loadPublic(uid, 'sr', profileSource('sr')?.base, undefined, MIHOMO_URL, readMihomo, policy);
}

async function readMihomo(uid: string, baseUrl: string, signal: AbortSignal): Promise<ProfileData | null> {
  const json = await requestProfile(`${baseUrl}/${uid}?lang=cn`, signal);

  if (
    !json?.player ||
    typeof json.player !== 'object' ||
    Array.isArray(json.player) ||
    (json.player.uid !== undefined && String(json.player.uid) !== uid) ||
    (json.uid !== undefined && String(json.uid) !== uid) ||
    (json.characters !== null && json.characters !== undefined && !Array.isArray(json.characters))
  ) {
    return null;
  }

  const avatars: ProfileAvatar[] = [];

  if (json.characters) {
    for (const ch of json.characters) {
      if (!integer(ch.level, 1, 80) || !integer(ch.rank ?? 0, 0, 6)) {
        return null;
      }
      let weapon: ProfileAvatar['weapon'] | undefined;

      if (ch.light_cone) {
        if (!ch.light_cone.name || !integer(ch.light_cone.level, 1, 80)) {
          return null;
        }
        if (!integer(ch.light_cone.rank, 1, 5) || !integer(ch.light_cone.rarity, 1, 5)) {
          return null;
        }
        weapon = {
          id: Number(ch.light_cone.id) || undefined,
          name: ch.light_cone.name ?? '',
          icon: ch.light_cone.icon ?? '',
          level: ch.light_cone.level ?? 1,
          rarity: ch.light_cone.rarity ?? 4,
          promotion: ch.light_cone.promotion,
          affix: ch.light_cone.rank ?? 1
        };
      }

      // 天赋 (行迹)
      let talent: TalentData | undefined;

      if (ch.skills?.length >= 3) {
        talent = {
          a: ch.skills[0]?.level ?? 0,
          e: ch.skills[1]?.level ?? 0,
          q: ch.skills[2]?.level ?? 0
        };
      }

      // 属性
      const stats: StatEntry[] = [];

      const combat: Record<string, number> = {};
      const baseSpeed = ch.attributes?.find((x: { field: string }) => x.field === 'spd')?.value;

      if (Number.isFinite(baseSpeed)) {
        combat.spdBase = baseSpeed;
      }
      for (const attr of ch.attributes ?? []) {
        if (['hp', 'atk', 'def'].includes(attr.field) && Number.isFinite(attr.value)) {
          combat[attr.field + 'Base'] = attr.value;
        }
      }
      const fields = new Map<string, { name: string; percent: boolean }>();

      for (const attr of [...(ch.attributes ?? []), ...(ch.additions ?? [])]) {
        const key = attr.field;

        if (typeof key !== 'string' || !key || !Number.isFinite(attr.value)) {
          return null;
        }
        combat[key] = (combat[key] ?? 0) + attr.value;
        fields.set(key, {
          name: SR_STAT_MAP[key] ?? attr.name ?? key,
          percent:
            !!attr.percent ||
            String(attr.display).endsWith('%') ||
            /^(?:crit_rate|crit_dmg|joy|elation|effect_hit|effect_res|break_dmg|heal_rate|sp_rate|[a-z]+_dmg)$/.test(key)
        });
      }
      for (const [key, { name, percent }] of fields) {
        const value = combat[key];

        stats.push({ key, name, value: percent ? (value * 100).toFixed(1) + '%' : String(Math.floor(value)) });
      }

      // 遗器
      const artifacts: ArtifactData[] = [];
      const slots = new Set<number>();

      if (ch.relics) {
        for (const relic of ch.relics) {
          if (!validPiece(false, Number(relic.type), slots, relic.rarity, relic.level, relic.main_affix, relic.sub_affix)) {
            return null;
          }
          const subStats: ArtifactSubstat[] = [];

          if (relic.sub_affix) {
            for (const sub of relic.sub_affix) {
              subStats.push({
                key: sub.field ?? '',
                name: sub.name ?? '',
                value: sub.display ?? String(sub.value ?? 0)
              });
            }
          }

          artifacts.push({
            pos: Number(relic.type ?? 0),
            setId: Number(relic.set_id) || undefined,
            name: relic.name ?? '',
            setName: relic.set_name ?? '',
            icon: relic.icon ?? '',
            rarity: relic.rarity ?? 5,
            level: relic.level ?? 0,
            mainKey: relic.main_affix?.field ?? '',
            mainName: relic.main_affix?.name ?? '',
            mainValue: relic.main_affix?.display ?? '',
            subStats
          });
        }
      }

      const raw = Number(ch.id);

      if (!Number.isSafeInteger(raw) || raw <= 0) {
        return null;
      }
      const joy = tables[raw]?.joy;
      const study = tables[raw]?.study;
      const memory = tables[raw]?.memory;
      const joyLevel = (id: number, title: string) => ch.skills?.find((x: { id?: number | string; name?: string }) => {
          return x.id === undefined ? x.name === title : Number(x.id) === id;
        })?.level;
      const trace = (text: string) => !!ch.skill_trees?.some((x: { name?: string; level: number }) => x.level > 0 && x.name?.endsWith(text));
      const candidate = tables[raw - 1000]?.enhanced;
      const enhanced = candidate?.proId === raw && (!ch.name || ch.name.replace(/Pro$/, '') === candidate.character);
      const trailPath = ['毁灭', '存护', '同谐', '记忆', '欢愉'][Math.floor((raw - 8001) / 2)];
      const chName =
        trailPath && (!ch.name || ['开拓者', '星', '穹'].includes(ch.name))
          ? (raw % 2 ? '穹·' : '星·') + trailPath
          : raw === 1224 && (!ch.name || ch.name === '三月七')
            ? '三月七·巡猎'
            : enhanced
              ? (candidate.character ?? '')
              : (ch.name ?? '');

      avatars.push({
        id: enhanced ? raw - 1000 : raw,
        enhanced,
        topazTrace: raw === 1112 && trace('透支'),
        inductionTrace: raw === 1305 && trace('归纳'),
        feixiaoTrace: raw === 1220 && trace('解形'),
        healingTrace: raw === 1203 ? trace('浇灌尘身') : raw === 1222 ? trace('朱燎') : raw === 1301 ? trace('崭新配方') : false,
        aventurine: raw === 1304 ? { leverage: trace('杠杆'), bingo: trace('宾果！') || trace('宾果!') || trace('宾果'), hot: trace('热手') } : undefined,
        ghostLoad: raw === 1315 && trace('幽灵装填'),
        loomTrace: raw === 1214 && trace('预兆机杼'),
        bearingTrace: raw === 1214 && trace('摧锋轴承'),
        aidTraces: tables[raw]?.aid
          ? { spark: trace('火花'), ignite: trace('点燃'), army: trace('军势'), command: trace('号令'), ward: trace('止厄'), arrival: trace('来者') }
          : undefined,
        studyTraces: tables[raw]?.study
          ? ['饥饿的地景', '冷漠的诚实', '视界外来信', '必要的留白', '质性的嬗变', '勇气', '秉持优雅', '重构谐乐', '偏离和弦', '海鸣', '枯叶'].filter(trace)
          : undefined,
        memoSkill: memory?.me ? joyLevel(memory.me.id, memory.me.name) : undefined,
        memoTalent: memory?.mt
          ? joyLevel(memory.mt.id, memory.mt.name)
          : memory?.mt2
            ? (joyLevel(memory.mt2.id, memory.mt2.name) ?? joyLevel(1407302, '月茧荫蔽的身躯'))
            : undefined,
        stormTrace: raw === 1409 && trace('暴风停歇'),
        musicianSkill: study?.me ? joyLevel(study.me, '叽叽啾啾四重奏') : undefined,
        musicianTalent: study?.mt ? joyLevel(study.mt, '扑翅雀跃的和声') : undefined,
        destructionTraces: tables[raw]?.destruction
          ? ['龙之骑士', '星之冠冕', '血祥罩衫', '起蛰', '英雄的孤傲', '王霸的竞逐', '身承炎炬万千', '照见英雄本色'].filter(trace)
          : undefined,
        nihilityTraces: tables[raw]?.debuff ? ['痛击', '追歼', '秘策', '奈落', '雷心', '盛会的泡沫', '珍珠的琴弦', '万淬心'].filter(trace) : undefined,
        iceTraces: tables[raw]?.iceGuard ? ['纯洁', '冰咒', '加护', '战意', '统领', '刚正'].filter(trace) : undefined,
        guardTrace: raw === 1208 ? trace('遁甲星舆') : raw === 1414 && trace('峥嵘'),
        fightingSpirit: [8001, 8002].includes(raw) && trace('斗志'),
        plumTrace: raw === 1303 && trace('物体呼吸中'),
        harmonyTraces: [8005, 8006].includes(raw) ? { solo: trace('卫我起舞'), toughness: trace('随波逐流') } : undefined,
        fireModules: raw === 1310 || raw === 2310 ? { core: trace('过载核心'), armor: trace('自限装甲'), shift: trace('偏时迸发') } : undefined,
        thornsTrace: ch.skill_trees?.some((x: { name?: string; level: number }) => x.name === '荆棘' && x.level > 0),
        alternateElationLevel: joy?.alternate ? joyLevel(raw * 1000 + 421, joy.alternate.title) : undefined,
        elationLevel: joy ? joyLevel(joy.skillId ?? raw * 1000 + 420, joy.title) : undefined,
        passiveLevel: ch.skills?.find((x: { type: string }) => x.type === 'Talent')?.level ?? ch.skills?.[3]?.level,
        tortureTrace:
          Number(ch.id) === 1005 &&
          ch.skill_trees?.some(
            (x: { id?: string | number; name?: string; level: number }) => (x.id === undefined || x.id === null ? x.name === '折磨' : String(x.id) === '1005101') && x.level > 0
          ),
        quantumTrace: ch.skill_trees?.some((x: { name: string; level: number }) => x.name === '割裂' && x.level > 0),
        name: chName,
        abbr: chName,
        element: ch.element?.name ?? '',
        rarity: ch.rarity ?? 5,
        level: ch.level ?? 0,
        cons: ch.rank ?? 0,
        fetter: 0,
        icon: getCharacterFace('sr', chName) ?? ch.icon ?? '',
        sideIcon: getCharacterFace('sr', chName) ?? ch.icon ?? '',
        weapon,
        talent,
        combat,
        stats: stats.length > 0 ? stats : undefined,
        artifacts: artifacts.length > 0 ? artifacts : undefined
      });
    }
  }

  return {
    uid,
    nickname: json.player.nickname ?? '',
    level: json.player.level ?? 0,
    signature: json.player.signature ?? '',
    avatars,
    ttl: json.ttl,
    updateTime: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  };
}

// ─── 统一入口 ────────────────────────────────────────

export function fetchProfile(uid: string, game: string, policy: ProfilePolicy = {}): Promise<ProfileData | null> {
  if (game === 'sr') {
    return fetchMihomoSR(uid, policy);
  }

  return fetchEnkaGS(uid, policy);
}
