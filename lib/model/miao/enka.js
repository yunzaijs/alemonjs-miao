import weapons from '../../assets/gs/weapons.json.js';
import { tables } from './damageTables.js';
import { getCharacterFace } from '../../assets/character/index.js';
import { FIGHT_PROP_MAP, getCharacterMeta } from './characters.js';

const weaponNames = new Map(weapons.map(w => [w.id, w.name]));
const ENKA_GS_URL = 'https://enka.network/api/uid';
const ENKA_GS_MIRROR = 'http://profile.microgg.cn/api/uid';
const EQUIP_TYPE_POS = {
    EQUIP_BRACER: 1,
    EQUIP_NECKLACE: 2,
    EQUIP_SHOES: 3,
    EQUIP_RING: 4,
    EQUIP_DRESS: 5
};
const ARTIFACT_PROP_NAME = {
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
function fmtArtifactValue(propId, value) {
    const isPercent = /_PERCENT|CRITICAL|CHARGE_EFFICIENCY|HEAL_ADD|_ADD_HURT/.test(propId);
    return isPercent ? `${value.toFixed(1)}%` : Math.floor(value).toString();
}
function extractStats(fightProps) {
    const stats = [];
    const entries = [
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
        const entry = {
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
async function fetchEnkaGS(uid) {
    const isCN = /^[125]/.test(uid);
    const baseUrl = isCN ? ENKA_GS_MIRROR : ENKA_GS_URL;
    const res = await fetch(`${baseUrl}/${encodeURIComponent(uid)}`, {
        headers: { 'User-Agent': 'alemonjs-miao/1.0' },
        signal: AbortSignal.timeout(15000)
    }).catch(() => null);
    if (!res?.ok) {
        return null;
    }
    const json = await res.json().catch(() => null);
    if (!json?.playerInfo) {
        return null;
    }
    const avatars = [];
    if (json.avatarInfoList) {
        for (const av of json.avatarInfoList) {
            const avatarId = av.avatarId;
            const meta = getCharacterMeta(avatarId);
            const level = Number(av.propMap?.['4001']?.val ?? 0);
            const consCount = av.talentIdList?.length ?? 0;
            const fetter = av.fetterInfo?.expLevel ?? 0;
            let talent;
            if (av.skillLevelMap) {
                const skillKeys = tables[avatarId]?.ids ?? Object.keys(av.skillLevelMap);
                const read = (index) => {
                    const id = skillKeys[index];
                    const base = Number(av.skillLevelMap[id] ?? 0);
                    return base;
                };
                talent = {
                    a: read(0),
                    e: read(1),
                    q: read(2)
                };
            }
            const combat = {};
            for (const [id, prop] of Object.entries(FIGHT_PROP_MAP)) {
                const raw = av.fightPropMap?.[id];
                if (typeof raw === 'number') {
                    combat[prop.key] = raw;
                }
            }
            const stats = av.fightPropMap ? extractStats(av.fightPropMap) : undefined;
            let weapon;
            const artifacts = [];
            if (av.equipList) {
                for (const equip of av.equipList) {
                    if (equip.flat?.itemType === 'ITEM_WEAPON') {
                        const affixMap = equip.weapon?.affixMap ?? {};
                        const affixLevel = Object.values(affixMap)[0];
                        weapon = {
                            stats: Array.isArray(equip.flat.weaponStats)
                                ? equip.flat.weaponStats.map((stat) => ({
                                    key: stat.appendPropId,
                                    name: ARTIFACT_PROP_NAME[stat.appendPropId] ?? stat.appendPropId,
                                    value: fmtArtifactValue(stat.appendPropId, stat.statValue)
                                }))
                                : undefined,
                            name: weaponNames.get(Number(equip.itemId)) ?? String(equip.flat.nameTextMapHash ?? ''),
                            icon: `https://enka.network/ui/${equip.flat.icon}.png`,
                            level: equip.weapon?.level ?? 1,
                            rarity: equip.flat.rankLevel ?? 4,
                            affix: (affixLevel ?? 0) + 1
                        };
                    }
                    else if (equip.flat?.itemType === 'ITEM_RELIQUARY') {
                        const pos = EQUIP_TYPE_POS[equip.flat.equipType ?? ''] ?? 0;
                        const mainStat = equip.flat.reliquaryMainstat;
                        const subStats = [];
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
        updateTime: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    };
}
const MIHOMO_URL = 'https://api.mihomo.me/sr_info';
const SR_STAT_MAP = {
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
async function fetchMihomoSR(uid) {
    const res = await fetch(`${MIHOMO_URL}/${encodeURIComponent(uid)}?lang=cn`, {
        headers: { 'User-Agent': 'alemonjs-miao/1.0' },
        signal: AbortSignal.timeout(15000)
    }).catch(() => null);
    if (!res?.ok) {
        return null;
    }
    const json = await res.json().catch(() => null);
    if (!json?.player) {
        return null;
    }
    const avatars = [];
    if (json.characters) {
        for (const ch of json.characters) {
            let weapon;
            if (ch.light_cone) {
                weapon = {
                    name: ch.light_cone.name ?? '',
                    icon: ch.light_cone.icon ?? '',
                    level: ch.light_cone.level ?? 1,
                    rarity: ch.light_cone.rarity ?? 4,
                    promotion: ch.light_cone.promotion,
                    affix: ch.light_cone.rank ?? 1
                };
            }
            let talent;
            if (ch.skills?.length >= 3) {
                talent = {
                    a: ch.skills[0]?.level ?? 0,
                    e: ch.skills[1]?.level ?? 0,
                    q: ch.skills[2]?.level ?? 0
                };
            }
            const stats = [];
            const combat = {};
            const baseSpeed = ch.attributes?.find((x) => x.field === 'spd')?.value;
            if (Number.isFinite(baseSpeed)) {
                combat.spdBase = baseSpeed;
            }
            for (const attr of ch.attributes ?? []) {
                if (['hp', 'atk', 'def'].includes(attr.field) && Number.isFinite(attr.value)) {
                    combat[attr.field + 'Base'] = attr.value;
                }
            }
            const fields = new Map();
            for (const attr of [...(ch.attributes ?? []), ...(ch.additions ?? [])]) {
                const key = attr.field;
                if (typeof key !== 'string' || !key || !Number.isFinite(attr.value)) {
                    continue;
                }
                combat[key] = (combat[key] ?? 0) + attr.value;
                fields.set(key, {
                    name: SR_STAT_MAP[key] ?? attr.name ?? key,
                    percent: !!attr.percent ||
                        String(attr.display).endsWith('%') ||
                        /^(?:crit_rate|crit_dmg|joy|elation|effect_hit|effect_res|break_dmg|heal_rate|sp_rate|[a-z]+_dmg)$/.test(key)
                });
            }
            for (const [key, { name, percent }] of fields) {
                const value = combat[key];
                stats.push({ key, name, value: percent ? (value * 100).toFixed(1) + '%' : String(Math.floor(value)) });
            }
            const artifacts = [];
            if (ch.relics) {
                for (const relic of ch.relics) {
                    const subStats = [];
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
            const joy = tables[raw]?.joy;
            const study = tables[raw]?.study;
            const joyLevel = (id, title) => ch.skills?.find((x) => {
                return x.id === undefined ? x.name === title : Number(x.id) === id;
            })?.level;
            const trace = (text) => !!ch.skill_trees?.some((x) => x.level > 0 && x.name?.endsWith(text));
            const candidate = tables[raw - 1000]?.enhanced;
            const enhanced = candidate?.proId === raw && (!ch.name || ch.name.replace(/Pro$/, '') === candidate.character);
            const trailPath = ['毁灭', '存护', '同谐', '记忆', '欢愉'][Math.floor((raw - 8001) / 2)];
            const chName = trailPath && (!ch.name || ['开拓者', '星', '穹'].includes(ch.name))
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
                thornsTrace: ch.skill_trees?.some((x) => x.name === '荆棘' && x.level > 0),
                alternateElationLevel: joy?.alternate ? joyLevel(raw * 1000 + 421, joy.alternate.title) : undefined,
                elationLevel: joy ? joyLevel(joy.skillId ?? raw * 1000 + 420, joy.title) : undefined,
                passiveLevel: ch.skills?.find((x) => x.type === 'Talent')?.level ?? ch.skills?.[3]?.level,
                tortureTrace: Number(ch.id) === 1005 &&
                    ch.skill_trees?.some((x) => (x.id === undefined || x.id === null ? x.name === '折磨' : String(x.id) === '1005101') && x.level > 0),
                quantumTrace: ch.skill_trees?.some((x) => x.name === '割裂' && x.level > 0),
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
        updateTime: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    };
}
function fetchProfile(uid, game) {
    if (game === 'sr') {
        return fetchMihomoSR(uid);
    }
    return fetchEnkaGS(uid);
}

export { ARTIFACT_PROP_NAME, extractStats, fetchEnkaGS, fetchMihomoSR, fetchProfile };
