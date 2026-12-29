import { memoryState, memoryIds, type MemoryTable } from './memorySouls';
import { abundanceIds } from './abundance';
import { harmonyIds, harmonyState } from './harmonySouls';
import { voidIds, voidState } from './voidSouls';
import { eruditionIds, eruditionState, appendEruditionSkills } from './erudition';
import { destructionIds, destructionSouls, appendDestructionSkills } from './destructionSouls';
import { marchMaster } from './marchMaster';
import { huntIds, huntState, appendHuntSkills, marchFollow } from './hunt';
import { studyState, type StudyTable } from './study';
import { destructionState, type DestructionTable } from './destruction';
import { nihilityState, type DebuffTable } from './nihility';
import { iceState, type IceTable, matrixState, dragonState, type MatrixTable, type DragonTable } from './protection';
import type { ProfileAvatar, TalentData } from './enka';
import { srTableName } from './srNames';
import { elationSouls } from './elationSouls';
import { elation } from './elation';
import { teamAid, type AidTable } from './aid';
import { bowstrings } from './harmony';
import { coneScenario, traceFollow } from './coneBattle';
import { sources } from './dotSources';
import { teamDots, statusAmp, hasTeamAmp } from './dotTeam';
import { superBreak, combustion, breakStats, fireSets, shieldSet, leverage, sparkleBuff } from './srEffects';
import { healing } from './healing';
import { weaknessState, weaknessRows, type WeaknessSpec } from './weakness';
import { tables, joyBase } from './damageTables';

export const defaultEnemy = 90;
export function minimumSoulRank(id: number, master?: string) {
  if (id === 1301) {
    return 6;
  }
  if (id === 8001 || id === 8002) {
    return 4;
  }

  return id === 1224 && !master ? 2 : 1;
}

export function hasSoulScenario(id: number) {
  const spec = tables[id];

  return (
    !!spec?.joy ||
    memoryIds.has(id) ||
    abundanceIds.has(id) ||
    harmonyIds.has(id) ||
    voidIds.has(id) ||
    eruditionIds.has(id) ||
    destructionIds.has(id) ||
    huntIds.has(id) ||
    !!(spec?.iceGuard ?? spec?.destruction ?? spec?.debuff ?? spec?.study ?? spec?.dragon ?? spec?.matrix) ||
    [1304, 1321, 1225, 8005, 8006, 1315, 1303, 1222, 1301, 1214, 8001, 8002, 8003, 8004, 1224].includes(id)
  );
}
export interface SkillTable {
  character?: string;
  joy?: {
    teamTruth?: number[];
    skillId?: number;
    alternate?: { title: string; area: number[]; bounce: number[]; heat: number[] };
    title: string;
    hits: number;
    team?: number[][];
    energy?: number;
    area: number[];
    bounce: number[];
  };
  enhanced?: SkillTable & { proId: number };
  burn?: number[];
  burnSpeed?: number[];
  yukong?: { attack: number[]; rate: number[]; cd: number[] };
  sparkle?: { cd: number[]; flat: number[]; layer: number[]; extra: number[] };
  study?: StudyTable;
  destruction?: DestructionTable;
  debuff?: DebuffTable;
  matrix?: MatrixTable;
  iceGuard?: IceTable;
  dragon?: DragonTable;
  hpOnly?: boolean;
  defOnly?: boolean;
  memory?: MemoryTable;
  aid?: AidTable;
  trailAttack?: number[];
  masterRates?: number[];
  masterSpeed?: number[];
  huntBoost?: number[];
  shield?: { slot: 'e' | 'q' | 't'; title: string; rates: number[]; fixed: number[]; stack: boolean };
  hellscape?: number[];
  transCrit?: number[];
  transBoost?: number[];
  lowHeal?: number[];
  heals?: { title: string; delayed?: boolean; stat?: 'hp' | 'atk' | 'def' | 'fixed' | 'max'; slot: 'e' | 't' | 'q'; rates: number[]; fixed: number[] }[];
  shred?: number[];
  weakness?: WeaknessSpec;
  dahlia?: number[];
  fox?: number[];
  breakBuff?: number[];
  resDown?: number[];
  ids: number[];
  tiles?: { bonus: number[]; attack: number[] };
  shockHit?: number[];
  pawn?: number[];
  debtor?: number[];
  hookSkill?: number[];
  claraBoost?: number[];
  huntFinal?: number[];
  huntSlow?: number[];
  huntSpeed?: number[];
  stateRates?: number[];
  vulnerability?: number[];
  stackAmp?: number[];
  ultimateAmp?: number[];
  skills: {
    slot: keyof TalentData | 't';
    title: string;
    bonus: string;
    dot?: boolean;
    layers?: number;
    hpRates?: number[];
    lost?: number[];
    hell?: boolean;
    trans?: boolean;
    additional?: boolean;
    masterHit?: boolean;
    memoLabel?: string;
    memoLevel?: number;
    memoPet?: boolean;
    soulOnly?: boolean;
    combustionBasic?: boolean;
    tiles?: boolean;
    counterLevel?: boolean;
    toughness?: number;
    breakUnits?: number;
    cipher?: 'primary' | 'adjacent';
    naturalIgnore?: number;
    follow?: boolean;
    requiresSpark?: boolean;
    concerto?: boolean;
    form?: 'core' | 'vendetta' | 'blood' | 'plain' | 'first' | 'second' | 'third' | 'wave' | 'treasure' | 'rain' | 'khaslana' | 'counter' | 'meteor' | 'finish';
    side?: boolean;
    action?: string;
    assist?: boolean;
    spiritHit?: boolean;
    focus?: boolean;
    dragon?: boolean;
    spirit?: boolean;
    soulDef?: number;
    defRates?: number[];
    huntHits?: number;
    afterUlt?: boolean;
    highToughness?: boolean;
    selfBonus?: number[];
    debt?: number[];
    ultRate?: number[];
    ultCd?: number[];
    detonate?: { slot: 'e' | 'q' | 't'; rates: number[] };
    rates: number[];
  }[];
}
export const hasEnhancedTable = (id: number) => !!tables[id]?.enhanced;
export const hasDamageTable = (id: number) => !!tables[id]?.skills.length;
export function stances(id: number, cons = 0) {
  if (id === 1005) {
    return ['队伍易伤'];
  }
  if (id === 1218) {
    return [...Array.from({ length: cons === 6 ? 9 : 5 }, (_, i) => '烬煨' + (i + 1) + '层'), '满层结界'];
  }
  if (id === 1108 || id === 1111) {
    return ['终结技后'];
  }
  if (id === 1210) {
    return Array.from({ length: cons === 6 ? 4 : 3 }, (_, i) => '吞火' + (i + 1) + '层');
  }
  if (id === 1102) {
    return ['再现', '再现加速'];
  }
  if (id === 10000046) {
    return ['开E', '低血', '蒸发', '融化', '低血蒸发', '低血融化'];
  }
  const skills = tables[id]?.skills ?? [];

  if (skills.some(s => s.bonus === 'pyroDmg')) {
    return ['蒸发', '融化'];
  }

  return skills.some(s => s.bonus === 'cryoDmg') ? ['融化'] : [];
}
export function weaponBonus(weapon: ProfileAvatar['weapon']) {
  const affix = weapon?.affix ?? 0;
  const result = { a: 0, e: 0, q: 0, normal: 0, charged: 0, qCrit: 0, description: '' };

  if (!weapon || !Number.isInteger(affix) || affix < 1 || affix > 5) {
    return result;
  }
  const prefix = weapon.name + '精炼 ' + affix + ' · ';

  if (weapon.name === '「渔获」') {
    const gain = 12 + 4 * affix;
    const crit = 4.5 + 1.5 * affix;

    result.q = gain / 100;
    result.qCrit = crit / 100;
    result.description = prefix + '元素爆发增伤 +' + gain + '%，暴击率 +' + crit + '%';
  } else if (weapon.name === '黑剑') {
    const gain = 15 + 5 * affix;

    result.a = gain / 100;
    result.description = prefix + '普攻和重击增伤 +' + gain + '%';
  } else if (weapon.name === '白缨枪' || weapon.name === '弓藏') {
    const gain = (weapon.name === '弓藏' ? 10 : 6) * (3 + affix);

    result.normal = gain / 100;
    result.charged = weapon.name === '弓藏' ? -0.1 : 0;
    result.description = prefix + '普通攻击增伤 +' + gain + '%' + (result.charged ? '，重击伤害 -10%' : '');
  } else if (weapon.name === '天空之傲') {
    const gain = 6 + 2 * affix;

    result.a = result.e = result.q = gain / 100;
    result.description = prefix + '伤害提升 +' + gain + '%';
  } else if (weapon.name === '阿莫斯之弓') {
    const gain = 9 + 3 * affix;

    result.a = gain / 100;
    result.description = prefix + '普攻和重击增伤 +' + gain + '%（不计飞行时间）';
  } else if (weapon.name === '绝弦' || weapon.name === '冬极白星') {
    const gain = (weapon.name === '绝弦' ? 6 : 3) * (3 + affix);

    result.e = result.q = gain / 100;
    result.description = prefix + '战技和元素爆发增伤 +' + gain + '%';
  }

  return result;
}
export function damage(
  game: 'gs' | 'sr',
  avatar: ProfileAvatar,
  stance = '',
  team = '',
  teammates: ProfileAvatar[] = [],
  enemy = defaultEnemy,
  cipher?: { value: number; targets: number; kind?: 'aha' },
  comrade?: number,
  accumulated?: number,
  master?: string
) {
  const rail = game === 'sr';

  if (comrade !== undefined && (!rail || avatar.id !== 1414 || !Number.isSafeInteger(comrade) || comrade < 1 || comrade > 99999)) {
    return '同袍攻击仅适用于丹恒·腾荒，范围 1 至 99999。';
  }
  if (cipher?.kind === 'aha') {
    if (!rail || avatar.id !== 1511 || team) {
      return '全队非真伤仅用于星神★阿哈的单人伤害估算。';
    }
    if (!Number.isSafeInteger(cipher.value) || cipher.value < 0 || cipher.value > 99999999 || ![1, 2, 3, 4, 5].includes(cipher.targets)) {
      return '请填写非负整数全队非真伤和 1 至 5 个目标。';
    }
    if (!tables[1511]?.joy?.teamTruth?.[(avatar.elationLevel ?? 0) - 1]) {
      return '缺少阿哈欢愉技等级，请刷新面板。';
    }
  } else if (cipher) {
    if (!rail || avatar.id !== 1406 || team) {
      return '记录值只用于赛飞儿的单人伤害估算。';
    }
    if (!Number.isSafeInteger(cipher.value) || cipher.value < 0 || cipher.value > 99999999 || ![1, 2, 3].includes(cipher.targets)) {
      return '请填写非负整数记录值和 1 至 3 个目标。';
    }
    if (!tables[1406]?.skills.find(x => x.cipher === 'primary')?.rates[(avatar.talent?.q ?? 0) - 1]) {
      return '缺少赛飞儿终结技等级，请刷新面板。';
    }
  }
  const version = stance.match(/^(强化|基础版)/)?.[0] ?? (rail && avatar.enhanced ? '强化' : '');
  const enhanced = version === '强化';

  if (version && (!rail || !hasEnhancedTable(avatar.id))) {
    return '暂未收录该角色的强化版倍率。';
  }
  const mode = stance.replace(/^(强化|基础版)/, '');
  const coneMode = mode.endsWith('光锥');

  if (coneMode && !rail) {
    return '光锥伤害仅支持星铁角色。';
  }
  if (master !== undefined && (!master || !rail || avatar.id !== 1224 || team)) {
    return '指定师父仅支持巡猎三月七单人面板。';
  }
  const hasDotName = sources.some(s => team.includes(s.name));
  const dotTeam = rail && avatar.id === 1005 && hasDotName;

  if (hasDotName && !dotTeam) {
    return '持续伤害队友仅支持卡芙卡的伤害模拟。';
  }
  if (team && !dotTeam && (rail || !/^(?:钟离)?(?:夜兰)?(?:万叶(?:\d{1,4}精通)?)?$/.test(team))) {
    return '队友增益仅支持原神，请按钟离、夜兰、万叶的顺序指定。';
  }
  const table = enhanced ? tables[avatar.id]?.enhanced : tables[avatar.id];

  if (table && (rail !== !!table.character || (rail && avatar.name && srTableName(avatar.name) !== srTableName(table.character ?? '')))) {
    return '角色名称或游戏与编号不匹配，请刷新公开面板。';
  }
  const input = avatar.combat;

  if (!input || !Number.isFinite(avatar.level) || avatar.level <= 0) {
    return '缺少战斗属性，请更新公开面板。';
  }
  let hp = input.hp;
  const hpOnly = !!table?.hpOnly;
  const defOnly = !!table?.defOnly;
  const aha = avatar.id === 1511;
  const panelJoy = input.elation ?? input.joy;
  const joyValue = Number.isFinite(panelJoy) && panelJoy >= 0 ? panelJoy : 0;

  if (aha && !joyBase[avatar.level - 1]) {
    return '缺少对应的欢愉等级基数。';
  }
  const fireTrail = [8003, 8004].includes(avatar.id);
  const soulMode = mode.startsWith('星魂');
  const unlocked = soulMode ? Number(avatar.cons) : 0;
  const soul = avatar.id === 1304 ? unlocked : 0;
  const danceSoul = avatar.id === 1321 ? unlocked : 0;

  if (soulMode && (!hasSoulScenario(avatar.id) || !Number.isInteger(unlocked) || unlocked < 1 || unlocked > 6)) {
    return '星魂模拟仅适用于砂金、大黑塔等已支持的角色，请确认展示柜已同步角色已解锁的星魂。';
  }
  if (avatar.id === 1301 && soulMode && unlocked < minimumSoulRank(avatar.id, master)) {
    return '加拉赫需要六魂才能模拟击破特攻提升。';
  }
  if (soul >= 4 && (!Number.isFinite(input.defBase) || input.defBase <= 0)) {
    return '四魂及以上需基础防御力，请更新砂金面板。';
  }
  if (soulMode && unlocked < minimumSoulRank(avatar.id, master)) {
    return avatar.id === 1224 ? '巡猎三月七需要二魂才能模拟师父攻击后的追击。' : '毁灭开拓者需要四魂。';
  }
  const fireSoul = fireTrail ? unlocked : 0;

  if (fireSoul >= 6 && !(Number.isFinite(input.defBase) && input.defBase > 0)) {
    return '存护开拓者六魂需要基础防御力，请更新面板。';
  }
  const originalDef = input.def + (soul >= 4 ? input.defBase * 0.4 : fireSoul >= 6 ? input.defBase * 0.3 : 0);
  const guardCone = coneMode && (table?.shield || table?.dragon || table?.matrix) ? coneScenario(avatar, input.spd, originalDef) : undefined;

  if (typeof guardCone === 'string') {
    return guardCone;
  }
  const def = originalDef + (guardCone?.defense ?? 0);
  const hasDef = Number.isFinite(def) && def > 0;

  if (
    (defOnly || fireTrail || (avatar.id === 1104 && avatar.iceTraces?.includes('战意')) || (avatar.id === 1001 && unlocked >= 4)) &&
    (!hasDef || !(input.def > 0))
  ) {
    return '缺少防御力，请刷新公开面板。';
  }

  if ((hpOnly || table?.hellscape) && (!Number.isFinite(hp) || hp <= 0)) {
    return '缺少生命上限，请刷新公开面板。';
  }
  let atk = hpOnly || defOnly || aha ? (Number.isFinite(input.atk) ? input.atk : 0) : input.atk;
  let crit = input[rail ? 'crit_rate' : 'cpct'];
  let cd = input[rail ? 'crit_dmg' : 'cdmg'];

  if ((!hpOnly && !defOnly && !aha && (!Number.isFinite(atk) || atk <= 0)) || !Number.isFinite(crit) || !Number.isFinite(cd) || cd < 0) {
    return '面板攻击力或双暴数据不完整。';
  }
  const joySoul = table?.joy && unlocked ? elationSouls(avatar.id, unlocked) : undefined;

  crit += joySoul?.crit ?? 0;
  cd += joySoul?.cd ?? 0;
  const hunt = !!(unlocked && table && huntIds.has(avatar.id));
  const destructive = !!unlocked && destructionIds.has(avatar.id);

  if (avatar.id === 1205 && unlocked >= 4) {
    if (!(input.hpBase > 0 && Number.isFinite(input.hpBase))) {
      return '刃四魂需要基础生命值，请刷新面板。';
    }
    hp += input.hpBase * 0.4;
  }
  const erudition = !!(unlocked && eruditionIds.has(avatar.id));
  const studySoul = table && (erudition || table.tiles) ? eruditionState(avatar, table, unlocked) : undefined;

  if (typeof studySoul === 'string') {
    return studySoul;
  }
  const voidSoul = unlocked && voidIds.has(avatar.id) ? voidState(avatar, unlocked, enhanced, mode) : undefined;

  if (typeof voidSoul === 'string') {
    return voidSoul;
  }
  const harmonySoul = unlocked && table && harmonyIds.has(avatar.id) ? harmonyState(avatar, table, unlocked, enhanced) : undefined;
  const memoMode = mode.startsWith('忆灵');

  if (memoMode && !table?.memory && avatar.id !== 1512) {
    return '忆灵视图仅适用于记忆角色。';
  }
  if (accumulated !== undefined && (!rail || avatar.id !== 1409 || !Number.isSafeInteger(accumulated) || accumulated < 1 || accumulated > 99999999)) {
    return '累计治疗只用于风堇，范围 1 至 99999999。';
  }
  const memory = table?.memory && (soulMode || memoMode || accumulated) ? memoryState(avatar, table, unlocked, accumulated) : undefined;

  if (accumulated && !memory?.extraRows.length) {
    return '缺少小伊卡忆灵技等级，请刷新公开面板。';
  }
  const battle =
    memory ??
    harmonySoul ??
    voidSoul ??
    studySoul ??
    (destructive
      ? destructionSouls(avatar, unlocked, enhanced)
      : hunt && table
        ? huntState(avatar, table, unlocked, enhanced)
        : table?.study
          ? studyState(avatar, table.study, unlocked)
          : table?.destruction
            ? destructionState(avatar, table.destruction, unlocked)
            : undefined);

  if (typeof battle === 'string') {
    return battle;
  }
  if (battle) {
    crit += battle.crit;
    cd += battle.cd;
    atk += battle.attack;
  }
  const debuff = table?.debuff ? nihilityState(avatar, table.debuff, unlocked) : undefined;

  if (typeof debuff === 'string') {
    return debuff;
  }
  if (debuff) {
    crit += debuff.crit;
    cd += debuff.cd;
  }
  const matrix = table?.matrix ? matrixState(avatar, table.matrix, unlocked) : undefined;

  if (matrix) {
    hp = matrix.hp;
    crit += matrix.crit;
    cd += matrix.cd;
  }
  const setMode = /^(?:星魂)?套装/.test(mode);
  const guard = setMode && rail ? shieldSet(avatar) : undefined;
  const sets = setMode && rail ? fireSets(avatar) : undefined;

  if (setMode && table?.shield && !guard) {
    return '护盾套装模拟需要圣骑士四件或隐士至少两件。';
  }
  if (setMode && !sets && !guard) {
    return '套装模拟需穿齐铁骑四件或支持的位面饰品两件。塔利亚、亚空异容所通用，铸炼宫仅限火属性。';
  }
  const weak = table?.weakness ? weaknessState(avatar, table.weakness, sets, unlocked) : undefined;

  if (weak) {
    crit += weak.critScale * 0.1;
    cd += weak.critScale * 0.5;
  } else if (sets && table?.weakness) {
    return '套装模拟需要有效的击破特攻和角色等级。';
  }
  const state = setMode ? '' : mode.replace(/^(星魂|忆灵)/, '').replace(/光锥$/, '');
  let coneSpeed = input.spd;
  const masterSpeed = !!master && unlocked >= 1;

  if (masterSpeed && coneMode && avatar.weapon?.name === '于夜色中') {
    if (!Number.isFinite(input.spdBase) || input.spdBase <= 0 || !Number.isFinite(input.spd) || input.spd <= 0) {
      return '一魂师父加速需要基础速度与面板速度，请更新面板。';
    }
    coneSpeed += input.spdBase * 0.1;
  }

  if (unlocked === 6 && avatar.id === 1206 && input.spdBase > 0 && Number.isFinite(input.spd)) {
    coneSpeed += (input.spdBase * (table?.huntSpeed?.[(avatar.passiveLevel ?? 0) - 1] ?? 0) * 2) / 100;
  }

  if (table?.trailAttack && unlocked >= 4) {
    crit += 0.25;
  }
  const leverageCrit = defOnly && avatar.aventurine?.leverage ? leverage(def) : 0;
  let rate = Math.min(1, Math.max(0, crit + leverageCrit));
  const level = rail ? 80 : enemy,
    offset = rail ? 20 : 100;
  const baseLevel = avatar.level + offset;
  const breakDefense = (ignore: number, extra: number) => baseLevel / (baseLevel + (level + offset) * Math.max(0, 1 - ignore - extra));
  const defense = (avatar.level + offset) / (avatar.level + level + offset * 2);
  let resist = rail ? 0 - (debuff?.pen ?? battle?.pen ?? 0) : 0.1;
  const notes: string[] = [...(matrix?.notes ?? []), ...(debuff?.notes ?? []), ...(battle?.notes ?? [])];

  resist -= joySoul?.pen ?? 0;
  if (aha) {
    notes.push(
      '普攻、战技追加与终结技按 20 笑点估算，终结技 5 次弹射全中。' +
        (cipher ? '手填本次阿哈时刻全队非真实伤害，真伤独立均分，不重复计算暴击和增益。' : '欢愉技未计依赖全队伤害记录的真实伤害。')
    );
  } else if (avatar.id === 1503) {
    notes.push('欢愉技提供队友下次攻击附伤。各档只列倍率，不代入真珠本人的属性。');
  } else if (avatar.id === 1505) {
    notes.push('终结技按 5 次弹射全中同一目标。狐狸老师单列一次追击，不含好活当赏附伤。');
  } else if (avatar.id === 1506) {
    notes.push('强化普攻按普攻等级，100 段合计。强化欢愉技按 6 段全中，不含隐藏分增益和盲盒。');
  } else if (avatar.id === 1513) {
    notes.push('按单目标全中。10 热意触发的普通欢愉技固定 20 笑点，强化技单列，不含好活当赏附伤。');
  } else if (table?.joy) {
    notes.push('普攻仅计主目标。欢愉技按群攻命中一次及 ' + (joySoul?.hits ?? table.joy.hits) + ' 次弹射全中同一目标，未计行迹与队友增益。');
  }

  if (table?.memory && !memory) {
    notes.push(
      avatar.id === 1407 ? '仅本人普攻及未召唤死龙时的战技主目标，不含连携、境界和忆灵伤害。' : '仅本人普通普攻，不含强化、连携、结界和忆灵独立伤害。'
    );
  }

  if (guard) {
    notes.push(guard.name + ' ' + guard.pieces + ' 件 · 护盾量 +' + Math.round(guard.bonus * 100) + '%' + (guard.cd ? '，假定自身持盾，暴伤 +15%。' : '。'));
  }
  if (defOnly) {
    if (avatar.aventurine?.leverage) {
      notes.push('杠杆 · 防御转化暴击率 +' + Math.round(leverageCrit * 100) + '%，实际暴击率上限 100%。');
    }
    if (avatar.aventurine?.hot) {
      notes.push('热手 · 开战时每人获得一份战技护盾。');
    }
    if (soul) {
      notes.push(
        '星魂 ' +
          soul +
          ' · 持盾暴伤 +20%，终结技提供战技护盾。' +
          (soul >= 2 ? '普攻后全抗降低 12%。' : '') +
          (soul >= 4 ? '追击后防御 +40%，按十段集火。' : '') +
          (soul >= 6 ? '三名队友持盾，增伤 +150%。' : '')
      );
    }
  }
  const spec = table?.shield;

  if (fireTrail) {
    notes.push('强化普攻按主目标与两名相邻敌人分列。三人合计已含主目标，不重复相加。');
    if (fireSoul) {
      notes.push(
        '一魂 · 普攻额外计入防御的 25%，强化普攻每人 50%。' +
          (fireSoul >= 2 ? '二魂 · 护盾追加防御 2% + 27。' : '') +
          (fireSoul >= 6 ? '六魂 · 按三层增防 30%。' : '')
      );
    }
  }
  const shieldLevel = spec?.slot === 't' ? avatar.passiveLevel : spec ? avatar.talent?.[spec.slot] : undefined;
  const shield = (() => {
    if (!spec) {
      return;
    }
    if (!hasDef || !shieldLevel || !spec.rates[shieldLevel - 1]) {
      notes.push('缺少防御力或护盾技能等级，未计算护盾。');

      return;
    }
    const ratio = spec.rates[shieldLevel - 1] + (fireSoul >= 2 ? 2 : 0),
      fixed = spec.fixed[shieldLevel - 1] + (fireSoul >= 2 ? 27 : 0);
    const multiplier = 1 + (guard?.bonus ?? 0);
    const raw = ((def * ratio) / 100 + fixed) * multiplier;
    // 宾果！行迹说明的 7.2% 比旧版 calc.js 中的 7% 更精确。
    const bingo = defOnly && avatar.aventurine?.bingo ? (def * 0.072 + 96) * multiplier : 0;

    return {
      title: spec.title,
      bonus: guard?.bonus ?? 0,
      bingo: bingo ? { each: Math.round(bingo), lowest: Math.round(2 * bingo) } : undefined,
      lv: shieldLevel,
      ratio,
      fixed,
      before: guardCone?.defense ? Math.round(((originalDef * ratio) / 100 + fixed) * multiplier) : undefined,
      value: Math.round(raw),
      cap: spec.stack ? Math.round(raw * 2) : undefined
    };
  })();
  const care = table?.heals ? healing(avatar, enhanced, undefined, unlocked, weak?.total) : undefined;
  const heals = care?.heals ?? [];

  if (table?.heals && !care) {
    return '治疗加成异常，请刷新面板。';
  }
  if (care?.abundance) {
    resist -= care.abundance.penetration;
  }
  if (care && (avatar.id === 1222 || avatar.id === 1203)) {
    atk = care.attack;
  }
  const hell = table?.hellscape?.[(avatar.talent?.e ?? 0) - 1];
  const ti = (avatar.passiveLevel ?? 0) - 1;

  if (table?.trailAttack) {
    const pct = table.trailAttack[ti] * 2;

    if (pct && Number.isFinite(input.atkBase) && input.atkBase > 0) {
      atk += (input.atkBase * pct) / 100;
      notes.push('牵制盗垒 · 按两层增攻 ' + Number(pct.toFixed(3)) + '%。');
    } else {
      notes.push('缺少基础攻击或天赋等级，未计牵制盗垒。');
    }
    notes.push(
      '终结技两种模式分列。' +
        (avatar.fightingSpirit ? '斗志 · 战技及安息全垒打仅主目标增伤 25%。' : '') +
        (unlocked >= 4 ? '四魂 · 已击破目标暴击率 +25%。' : '')
    );
  }
  if (table?.huntBoost) {
    notes.push('强化普攻按天赋增伤已生效。普通状态 3 至 6 段，终结技后 5 至 8 段。');
    notes.push('额外段逐次判定，平均分别为 4.176 和 6.952 段。' + (unlocked >= 6 ? '六魂 · 终结技后强化普攻暴伤 +50%。' : ''));
  }
  const transCrit = table?.transCrit?.[ti];
  const baseTrans = table?.transBoost?.[ti];
  const transBoost = baseTrans && baseTrans + (unlocked >= 4 ? (hpOnly ? 20 : 30) : 0);
  const transReady = transCrit && transBoost && (hpOnly || (Number.isFinite(input.atkBase) && input.atkBase > 0));

  if (table?.hellscape) {
    notes.push(hell ? '地狱变增伤 ' + hell + '%，仅普通支离剑未开启。终结技按累计已损生命为上限的 0% 和 90% 分列。' : '缺少战技等级，仅列普通支离剑。');
  }
  if (table?.transCrit) {
    notes.push(
      transReady
        ? '转魄暴击率 +' +
            transCrit +
            '%，' +
            (hpOnly
              ? '按 5 层月色，暴伤 +' + Number(((transBoost ?? 0) * 5).toFixed(3)) + '%。'
              : '按队友扣血达到加攻上限，增加基础攻击的 ' + transBoost + '%。')
        : '缺少天赋等级或基础攻击力，未列转魄状态。'
    );
  }
  if (care) {
    notes.push(...care.notes);
    notes.push('治疗加成 ' + Number((care.bonus * 100).toFixed(2)) + '%，按单次回复估算，未计受治疗加成和溢出。');
  }
  let shred = debuff?.shred ?? battle?.ignore ?? 0;

  if (rail && avatar.id === 1004) {
    if (enhanced) {
      shred = 0.4;
    }
    notes.push(
      enhanced
        ? '按失重已生效，减防 40%。战技单段与五段集火分列。'
        : unlocked === 6
          ? '战技单段与四段集火分列。'
          : '战技单段与三段集火分列，随机段不保证命中同一目标。'
    );
    notes.push('减速目标的天赋附加伤害单列一次，不计入其他行。未计额外行迹。');
  }
  const yukong = bowstrings(avatar, table?.yukong);

  if (yukong) {
    notes.push('鸣弦号令按持有 2 层列示。下方自身攻击未加战技与终结技的辅助增益。');
  }

  if (table?.sparkle) {
    notes.push('辅助效果按天赋叠满估算，未叠加到花火自身普攻。未计额外行迹。');
  }

  if (enhanced) {
    if (avatar.id === 1006) {
      const down = table?.resDown?.[(avatar.talent?.e ?? 0) - 1];
      const reduction = table?.shred?.[(avatar.talent?.q ?? 0) - 1];

      if (!down || !reduction) {
        return '强化银狼需要战技和终结技等级。';
      }
      shred = reduction;
      resist -= down;
      notes.push(
        '强化银狼 · 假设战技减抗 ' +
          Number((down * 100).toFixed(2)) +
          '%、终结技减防 ' +
          Number((reduction * 100).toFixed(2)) +
          '% 已生效。不计弱点与随机缺陷。'
      );
    } else if (avatar.id === 1102) {
      notes.push('强化希儿 · 按单次命中计算，不累计自动战技、额外回合与夜行。');
    } else if (avatar.id === 1005) {
      notes.push(avatar.thornsTrace ? '强化卡芙卡 · 荆棘已解锁，追击引爆 80%。' : '强化卡芙卡 · 未确认荆棘，追击仅计直伤。');
      notes.push('按主目标计算，未计相邻目标和折磨的条件攻击加成。');
    }
  } else if (version) {
    notes.push('基础版模拟 · 沿用当前公开面板属性。');
  }
  const low = stance.startsWith('低血');
  const butterfly = !rail && avatar.id === 10000046 && !!stance;
  const reaction = stance.match(/蒸发|融化/)?.[0];
  let multiplier = 1;
  let extra = debuff?.bonus ?? battle?.bonus ?? 0;

  shred += joySoul?.ignore ?? 0;
  let enemyAmp = table?.dragon && unlocked >= 6 ? 0.2 : (debuff?.amp ?? battle?.vulnerability ?? 0),
    dotAmp = voidSoul?.dotTaken ?? 0,
    ultAmp = debuff?.ultAmp ?? 0;

  enemyAmp += joySoul?.taken ?? 0;

  if (table?.weakness) {
    const spec = table.weakness;

    if (!weak) {
      notes.push('缺少有效击破特攻或等级，仅列常规技能。');
    }
    if (spec.kind === 'physical') {
      const duel = spec.amp[(avatar.talent?.e ?? 0) - 1];

      enemyAmp = (duel ?? 0) / 100 + (unlocked >= 4 ? 0.12 : 0);
      shred = unlocked >= 1 ? 0.16 : 0;
      notes.push((duel ? '绝命对峙 · 易伤 ' + Number((enemyAmp * 100).toFixed(2)) + '%。' : '未确认绝命对峙等级。') + '优势口袋另列，按目标已击破计算。');
      if (weak && avatar.ghostLoad) {
        notes.push('幽灵装填 · 暴击率 +' + Number((weak.critScale * 10).toFixed(2)) + '%，暴伤 +' + Number((weak.critScale * 50).toFixed(2)) + '%。');
      }
      if (unlocked) {
        notes.push(
          '星魂 ' + unlocked + ' · 无视防御 16%。' + (unlocked >= 2 ? '获得口袋后击破特攻 +30%。' : '') + (unlocked >= 6 ? '含主目标额外 40% 击破伤害。' : '')
        );
      }
    } else if (spec.kind === 'ice') {
      const pen = spec.amp[(avatar.talent?.q ?? 0) - 1];

      resist -= (pen ?? 0) / 100;
      if (unlocked && pen) {
        shred = 0.2;
        notes.push('一魂 · 结界内无视 20% 防御。');
      }
      if (unlocked >= 2) {
        if (Number.isFinite(input.atkBase) && input.atkBase > 0) {
          atk += input.atkBase * 0.4;
          notes.push('二魂 · 对已击破目标增加基础攻击的 40%。');
        } else {
          notes.push('缺少基础攻击，未计二魂。');
        }
      }
      if (unlocked >= 4 && weak) {
        notes.push('四魂 · 击破后 3 回合内，击破特攻 +100%。');
      }
      if (unlocked >= 6) {
        notes.push('六魂 · 天赋倍率额外 +200 个百分点。');
      }
      notes.push(
        (pen ? '终结技期间 · 穿透 ' + pen + '%。' : '缺少终结技等级，未计穿透。') +
          (avatar.plumTrace ? '物体呼吸中 · 击破特攻 +20%。' : '') +
          '天赋按 90% 伤害系数。未计战技及秘技。'
      );
    } else if (spec.kind === 'imaginary') {
      if (avatar.studyTraces?.includes('枯叶')) {
        notes.push('枯叶按当前攻击力换算击破易伤，仅影响击破伤害。');
      }
      if (avatar.studyTraces?.includes('海鸣')) {
        notes.push('海鸣按每 10 点实际削韧列出超击破，已包含 60% 转化，不重复计算削韧效率。');
      }
    } else if (spec.kind === 'besotted') {
      const amp = spec.amp[ti];

      if (amp) {
        notes.push('酩酊 · 击破易伤 ' + amp + '%，按终结技后强化普攻击破火弱点，不含后续灼烧。');
      }
      if (unlocked >= 6) {
        notes.push('六魂削韧效率 +20%，不放大普通击破伤害。');
      }
    } else {
      const amp = spec.amp[(avatar.talent?.q ?? 0) - 1];

      if (unlocked) {
        shred = 0.2;
        notes.push('一魂 · 按击破后减防 20% 计算，削韧效率不放大普通击破。');
      }
      if (unlocked >= 6) {
        resist -= 0.2;
        notes.push('六魂 · 浮元在场减抗 20%。额外四击按集火上限单列，实际目标随机。');
      }
      if (amp) {
        notes.push('终结技弱点击破按击破易伤 ' + amp + '% 估算，单列火击破，不含后续灼烧。');
      }
    }
  }
  if (rail && (avatar.id === 1504 || avatar.id === 1321)) {
    const bait = avatar.id === 1504;

    shred = table?.shred?.[(avatar.talent?.[bait ? 'e' : 'q'] ?? 0) - 1] ?? 0;
    notes.push((bait ? '饲饵' : '败谢') + (shred ? '生效，减防 ' + Number((shred * 100).toFixed(2)) + '%。' : '等级缺失，未计减防。'));
  }
  const partner = !!table?.breakBuff && !table.fox;
  const dance = rail && (table?.dahlia || table?.breakBuff) ? superBreak(avatar, table, unlocked, sets) : undefined;
  const seven = partner && unlocked >= 6;
  const foxAmp = table?.fox && unlocked >= 4 ? 0.2 : 0;

  if (table?.breakBuff) {
    if (table.fox) {
      shred = table.shred?.[(avatar.talent?.e ?? 0) - 1] ?? 0;
      notes.push('按狐祈给自身，强化普攻分列主目标和单个相邻目标。' + (shred ? '减防 ' + Number((shred * 100).toFixed(2)) + '%。' : '未计减防。'));
      if (unlocked) {
        notes.push('星魂 ' + unlocked + ' · 削韧效率 +' + (unlocked >= 6 ? 100 : 50) + '%。' + (foxAmp ? '击破伤害 +20%。' : ''));
      }
    } else {
      notes.push(
        '伴舞按单敌集火。' +
          (avatar.harmonyTraces?.solo ? '卫我起舞 +60%。' : '未计卫我起舞。') +
          (avatar.harmonyTraces?.toughness ? '随波逐流使首段削韧翻倍。' : '未计随波逐流。')
      );
      if (unlocked >= 4 && dance) {
        notes.push('四魂 · 其他队友击破特攻 +' + Number((dance.total * 15).toFixed(2)) + '%，不回加自身。');
      }
      if (seven) {
        notes.push('六魂 · 战技增加两段，按七段集火。');
      }
    }
    if (!dance) {
      const reason = table.fox ? '需有效击破特攻、战技和天赋等级。' : '需有效击破特攻和终结技等级。';

      if (sets) {
        return '套装模拟' + reason;
      }
      notes.push('仅列直伤，超击破' + reason);
    } else {
      notes.push(
        dance.summary.title + ' · 击破特攻 ' + Number((dance.total * 100).toFixed(2)) + '%，超击破转化 ' + Number(((dance.scale ?? 0) * 100).toFixed(2)) + '%。'
      );
    }
  }

  if (table?.dahlia) {
    if (sets && !dance) {
      return '套装模拟需要有效的击破特攻和角色等级，请更新大丽花面板。';
    }
    if (danceSoul >= 2) {
      resist -= 0.2;
    }
    if (danceSoul >= 4) {
      enemyAmp += 0.12;
    }
    if (danceSoul) {
      notes.push(
        '星魂 ' +
          danceSoul +
          ' · 追击转化 +40%，不计首次固定削韧。' +
          (danceSoul >= 2 ? '减抗 20%。' : '') +
          (danceSoul >= 4 ? '追击后易伤 12%，按十段集火。' : '') +
          (danceSoul >= 6 ? '击破特攻 +150%。' : '')
      );
    }
    notes.push(
      dance
        ? '击破特攻 ' +
            Number((dance.total * 100).toFixed(2)) +
            '% · 战技按结界转化。' +
            (dance.scale ? '追击超击破倍率 ' + Number((dance.scale * 100).toFixed(2)) + '%。' : '缺少天赋等级。')
        : '缺少有效击破特攻或等级，仅列直伤。'
    );
  }
  if (rail && avatar.id === 1403) {
    if (unlocked && (!table?.resDown?.[(avatar.talent?.e ?? 0) - 1] || !table?.vulnerability?.[(avatar.talent?.q ?? 0) - 1])) {
      return '缇宝星魂需要战技和终结技等级，请刷新公开面板。';
    }
    const pen = table?.resDown?.[(avatar.talent?.e ?? 0) - 1] ?? 0;

    enemyAmp = (table?.vulnerability?.[(avatar.talent?.q ?? 0) - 1] ?? 0) / 100;
    resist -= pen;
    notes.push(
      (pen ? '神启穿透 ' + Number((pen * 100).toFixed(2)) + '%' : '未计神启') +
        '，' +
        (enemyAmp ? '结界易伤 ' + Number((enemyAmp * 100).toFixed(2)) + '%。' : '未计结界易伤。')
    );
  }
  const withTeamAmp = state === '队伍易伤' && avatar.id === 1005;

  if (withTeamAmp && !hasTeamAmp(team)) {
    return '队伍易伤请至少加入桑博、桂乃芬、椒丘、卢卡中的一名。';
  }

  if (state) {
    if (avatar.id === 1210 && state === '吞火4层' && avatar.cons !== 6) {
      return '吞火第 4 层需要桂乃芬星魂 6。';
    }
    if (avatar.id === 1218 && /^烬煨[6-9]层$/.test(state) && avatar.cons !== 6) {
      return '烬煨超过 5 层需要椒丘星魂 6。';
    }
    if (!stances(avatar.id, avatar.cons).includes(state)) {
      return '该角色不支持这一战斗状态。';
    }
    const refine = avatar.weapon?.affix ?? 0;
    const valid = Number.isInteger(refine) && refine >= 1 && refine <= 5;

    if (butterfly) {
      const ratio = table?.stateRates?.[(avatar.talent?.e ?? 0) - 1];

      if (!ratio || !(input.hp > 0) || !(input.atkBase > 0) || !Number.isFinite(input.hp + input.atkBase)) {
        return '需要生命上限、基础攻击力和元素战技等级。';
      }
      const gain = Math.min(input.atkBase * 4, (input.hp * ratio) / 100);

      atk += gain;
      notes.push('蝶引来生 · 攻击力 +' + Math.round(gain) + '，普攻与重击转为火伤');
      if (low) {
        if (avatar.promoted) {
          extra = 0.33;
          notes.push('血之灶火 · 火伤 +33%');
        }
        if (avatar.weapon?.name === '护摩之杖' && valid) {
          const homa = (input.hp * (1 + (refine - 1) * 0.2)) / 100;

          atk += homa;
          notes.push('护摩之杖 · 低血额外攻击力 +' + Math.round(homa));
        }
      }
    } else if (table?.vulnerability) {
      const amp = statusAmp(avatar, state);

      if (typeof amp === 'string') {
        return amp;
      }
      enemyAmp = amp.all;
      dotAmp = amp.dot;
      ultAmp = amp.ultimate;
      notes.push(amp.label);
    } else if (rail && !withTeamAmp) {
      const ratio = table?.stateRates?.[(avatar.passiveLevel ?? 0) - 1];

      if (!ratio) {
        return '未读取到希儿的再现天赋等级。';
      }
      extra = ratio / 100;
      notes.push('再现 · 伤害提高 ' + ratio + '%');
      if (avatar.quantumTrace) {
        resist -= enhanced ? 0.25 : 0.2;
        notes.push(enhanced ? '割裂 · 量子抗性穿透 +25%' : '割裂 · 量子抗性穿透 +20%');
      }
      const accelerated = state === '再现加速';

      if (accelerated && !(input.spdBase > 0)) {
        return '缺少基础速度，无法计算战技加速。';
      }
      const speed = input.spd + (accelerated ? input.spdBase * (unlocked >= 2 ? 0.5 : 0.25) : 0);

      if (accelerated && Number.isFinite(speed)) {
        notes.push((unlocked >= 2 ? '归刃 · 两层加速后速度 ' : '归刃 · 一层加速后速度 ') + speed.toFixed(2));
      }
      coneSpeed = speed;
    }
  }
  // 再现指令沿用希儿专武的速度增益，与显式光锥模拟共用同一份倍率。
  const night = avatar.id === 1102 && !!state && avatar.weapon?.name === '于夜色中';
  const coneActor = weak && [1222, 1301].includes(avatar.id) ? { ...avatar, combat: { ...input, break_dmg: weak.total } } : avatar;
  const cone = guardCone ?? (coneMode || night ? coneScenario(coneActor, coneSpeed, undefined, soulMode) : undefined);

  if (typeof cone === 'string') {
    return cone;
  }
  const support = table?.sparkle ? sparkleBuff(avatar, table, enhanced, cone?.cd, unlocked) : undefined;
  const harmony = cone?.harmony?.effects;

  if (harmony && support?.crit !== undefined && cone?.harmony?.targetCd) {
    harmony.push({ label: '战技目标 · 合计暴伤增益', value: '+' + Number(((support.crit + cone.harmony.targetCd) * 100).toFixed(2)) + '%' });
  }
  const baseAid = table?.aid ? teamAid(avatar, table.aid, atk, cd, 0, unlocked) : undefined;

  if (baseAid) {
    atk += baseAid.atk;
    rate = Math.max(rate, baseAid.crit);
    crit = Math.max(crit, baseAid.crit);
  }
  const fightingSpirit = avatar.id === 1104 && avatar.iceTraces?.includes('战意');

  if (fightingSpirit) {
    atk += originalDef * 0.35;
  }
  const originalAtk = atk;

  if (fightingSpirit) {
    atk += (def - originalDef) * 0.35;
  }
  const originalRate = guardCone?.defense && defOnly && avatar.aventurine?.leverage ? Math.min(1, Math.max(0, crit + leverage(originalDef))) : rate;

  if (cone) {
    notes.push(...cone.notes);
    if (hpOnly && cone.attack) {
      notes.push('本版技能只按生命上限计算，光锥的攻击力增益不计入伤害。');
    }
    if (!hpOnly && !defOnly) {
      atk += cone.attack;
    }
    rate = Math.min(1, Math.max(0, crit + leverageCrit + cone.crit));
  }
  const aid = table?.aid && cone ? teamAid(avatar, table.aid, atk - (baseAid?.atk ?? 0), cd + cone.cd, cone.harmony?.speed, unlocked) : baseAid;

  if (aid) {
    if (partner && unlocked >= 4) {
      aid.effects.push({ label: '四魂 · 其他队友击破特攻', value: dance ? '+' + Number((dance.total * 15).toFixed(2)) + '%' : '—' });
    }
    if (avatar.id === 1303 && weak && avatar.talent?.q) {
      aid.effects.push({ label: '残梅绽 · 行动延后', value: Number((weak.total * 20 + 10).toFixed(2)) + '%' });
    }
    notes.push(...aid.notes);
  }
  const burn = table?.burn ? combustion(avatar, table, enhanced, atk, sets, cone?.breakAmp) : undefined;
  const originalBurn = table?.burn ? combustion(avatar, table, enhanced, originalAtk, sets) : undefined;

  if (table?.burn) {
    if (!burn || !originalBurn) {
      return '请更新流萤等级、击破特攻及终结技等级。';
    }
    if (input.break_dmg === undefined) {
      notes.push('展示柜未提供击破特攻，初值按 0 计算。');
    }
    notes.push('强化战技直伤最多计 360% 击破特攻。超击破不受此上限影响。');
    notes.push(
      avatar.fireModules?.armor
        ? '自限装甲 · 超击破转化 ' +
            Math.round(burn.scale * 100) +
            '%，计 ' +
            (unlocked === 6 ? 100 : 50) +
            '% 弱点击破效率与 ' +
            Number((burn.amp * 100).toFixed(2)) +
            '% 击破易伤。'
        : '未确认自限装甲，未计超击破。'
    );
    notes.push('按已击破目标，主目标与单个相邻目标分列。未计队友、星魂' + (sets ? '。' : '和套装条件效果。'));
  }
  const xueyi = rail && avatar.id === 1214;
  const loom =
    xueyi && avatar.loomTrace && Number.isFinite(input.break_dmg) && input.break_dmg >= 0
      ? breakStats(avatar, input.break_dmg + (unlocked >= 4 && table?.skills.find(s => s.highToughness)?.rates[(avatar.talent?.q ?? 0) - 1] ? 0.4 : 0), sets)
      : undefined;
  const loomBonus = Math.min(2.4, loom?.total ?? 0);

  if (xueyi) {
    notes.push('满削韧一项按敌方韧性至少 50%、增伤取上限、未击破系数 0.9。其余按已击破目标。');
    if (avatar.bearingTrace) {
      notes.push('摧锋轴承 · 仅满削韧一项增伤 10%。');
    }
    if (loom) {
      notes.push('预兆机杼 · 击破特攻 ' + Number((loom.total * 100).toFixed(2)) + '%，增伤 ' + Number((loomBonus * 100).toFixed(2)) + '%。');
    } else if (avatar.loomTrace) {
      notes.push('缺少击破特攻，未计预兆机杼。');
    }
    if (unlocked) {
      notes.push('一魂 · 恶报增伤 40%。' + (unlocked >= 4 && loom && avatar.talent?.q ? '四魂 · 按终结技增益有效，击破特攻 +40%。' : ''));
    }
  }
  if (sets) {
    const measured = (burn ?? dance)?.summary.measured ?? weak?.measured ?? loom?.measured;

    notes.push('常驻属性沿用公开面板，只追加套装条件效果。');
    if (sets.planar === 316) {
      notes.push('按此前已命中火弱点，铸炼宫效果仍在持续。');
    }
    if (sets.planar === 307 || sets.planar === 330) {
      notes.push(
        measured === undefined
          ? '缺少速度，不计速度条件效果。'
          : (sets.planar === 307 ? (burn ? '完全燃烧速度 ' : '面板速度 ') : '入场速度 ') + Number(measured.toFixed(2)) + '，达到 145 时生效。'
      );
    }
  }
  // 单次命中假设存在对应附着。只展示可触发增幅反应的伤害项。
  const pyro = tables[avatar.id]?.skills.some(s => s.bonus === 'pyroDmg');

  // 两件套的常驻火伤已在面板中，四件套按实际穿戴部位去重。
  const witch =
    !rail &&
    pyro &&
    new Set((avatar.artifacts ?? []).filter(a => a.setName === '炽烈的炎之魔女' && Number.isInteger(a.pos) && a.pos >= 1 && a.pos <= 5).map(a => a.pos)).size >=
      4;

  if (witch && butterfly) {
    extra += 0.075;
    notes.push('魔女四件套 · 开启战技一层，火伤 +7.5%');
  }
  if (reaction) {
    const mastery = input.mastery;

    if (!Number.isFinite(mastery) || mastery < 0) {
      return '面板缺少有效元素精通，请更新公开面板。';
    }
    const base = reaction === '融化' && pyro ? 2 : 1.5;

    if (witch) {
      notes.push('魔女四件套 · ' + reaction + '反应加成 +15%');
    }
    const refine = avatar.weapon?.affix ?? 0;

    if (reaction === '蒸发' && avatar.weapon?.name === '匣里灭辰' && Number.isInteger(refine) && refine >= 1 && refine <= 5) {
      const gain = 20 + 4 * (refine - 1);

      extra += gain / 100;
      notes.push('匣里灭辰 · 目标附水，伤害 +' + gain + '%');
    }
    multiplier = base * (1 + ((25 / 9) * mastery) / (mastery + 1400) + (witch ? 0.15 : 0));
    const aura = reaction === '蒸发' ? '火打水' : pyro ? '火打冰' : '冰打火';

    notes.push(aura + ' · ' + reaction + ' ×' + base + '，精通 ' + Math.round(mastery) + '，合计 ×' + multiplier.toFixed(3));
  }
  const elements = new Map([
    ['pyroDmg', '火'],
    ['cryoDmg', '冰'],
    ['electroDmg', '雷'],
    ['hydroDmg', '水']
  ]);
  let swirl = 0;

  if (team.includes('万叶')) {
    const manual = team.match(/万叶(\d+)精通/);
    const kazuha = teammates.find(x => x.id === 10000047);
    const mastery = manual ? Number(manual[1]) : kazuha?.combat?.mastery;

    if (!manual && kazuha && !kazuha.promoted) {
      return '展示柜中的枫原万叶尚未解锁风物之诗咏。可用「万叶800精通」模拟。';
    }
    if (mastery === undefined || !Number.isFinite(mastery) || mastery <= 0) {
      return '缺少万叶的有效元素精通。请在同一展示柜加入万叶，或指定数值，例如 /胡桃伤害 万叶800精通。';
    }
    const element = tables[avatar.id]?.skills.map(x => elements.get(x.bonus)).find(Boolean);

    if (!element) {
      return '此角色没有可应用万叶扩散增伤的技能。';
    }
    swirl = mastery * 0.0004;
    notes.push(
      '万叶 · ' +
        (manual ? '指定' : '展示柜') +
        '精通 ' +
        Number(mastery.toFixed(1)) +
        '，假设已扩散' +
        element +
        '，' +
        element +
        '伤 +' +
        Number((swirl * 100).toFixed(2)) +
        '%'
    );
  }
  const weapon = weaponBonus(rail ? undefined : avatar.weapon);

  if (weapon.description) {
    notes.push(weapon.description);
  }
  if (soul >= 2) {
    resist -= 0.12;
  }
  const soloResist = resist;
  const yelan = team.includes('夜兰') ? 0.2725 : 0;

  if (team.includes('钟离')) {
    resist -= 0.2;
    notes.push('钟离 · 玉璋护盾生效，近距离全抗降低 20%，负抗部分折半');
  }
  if (yelan) {
    notes.push('夜兰 · 玄掷玲珑按 7.5 秒估算，场上角色增伤 +27.25%');
  }
  const resistFactor = !rail && resist < 0 ? 1 - resist / 2 : 1 - resist;
  const allies = dotTeam ? teamDots(team, teammates, level, withTeamAmp, cone?.shred, voidSoul?.dotBonus) : [];

  if (typeof allies === 'string') {
    return allies;
  }
  if (dotTeam) {
    if (!avatar.talent?.q || !avatar.talent.e) {
      return '队伍引爆需要卡芙卡的战技和终结技等级，请更新面板。';
    }
    for (const ally of allies) {
      if (ally.amp) {
        enemyAmp += ally.amp.all;
        dotAmp += ally.amp.dot;
        ultAmp += ally.amp.ultimate;
      }
    }
    if (team.includes('卢卡')) {
      notes.push('裂伤按攻击倍率上限，目标生命上限较低时，队伍结果可能偏高。');
    }
    if (team.includes('黑天鹅')) {
      notes.push('奥迹引爆不含自然结算的无视防御与相邻伤害。');
    }
    notes.push(
      enhanced
        ? '强化终结技直接引爆队友的持续伤害。'
        : avatar.tortureTrace
          ? '已解锁折磨，战技与终结技均引爆队友状态。'
          : '未确认折磨行迹，仅战技引爆队友状态，终结技只计自身触电。'
    );
  }
  const rows: {
    slot: keyof TalentData | 't';
    title: string;
    lv: number;
    ratio: number;
    bonus: number;
    effectiveDefense: number;
    vulnerability: number;
    hpRatio: number;
    atkRatio: number;
    defExtra: number;
    defRatio: number;
    additional?: boolean;
    masterHit?: boolean;
    memoLabel?: string;
    memoLevel?: number;
    memoPet?: boolean;
    soulOnly?: boolean;
    superBreak?: number;
    trueDamage?: number;
    hitRate: number;
    critDamage: number;
    solo: number;
    baseline: number;
    normal: number;
    critical: number | null;
    dot: boolean;
    trigger?: string;
    triggerSlot?: 'e' | 'q' | 't';
    contributions?: { name: string; amount: number }[];
    expected: number;
  }[] = [];

  const coneEffects: { label: string; value: string }[] = [];

  if (cone?.utility && table) {
    const { name, first, second, speed } = cone.utility;
    const pct = (n: number) => Number(n.toFixed(2)) + '%';
    const show = (label: string, value: string) => coneEffects.push({ label, value });
    const acceleration = (percent: number) => {
      const total = speed + (input.spdBase * percent) / 100;

      show('速度 +' + pct(percent), input.spdBase > 0 && speed > 0 && Number.isFinite(total) ? String(Number(total.toFixed(2))) : '缺少速度面板');
    };

    switch (name) {
      case '致长夜的星光':
        show('忆灵无视防御', pct(first));
        show('忆灵消失回能', '+' + second);
        break;
      case '愿虹光永驻天空':
        show('消耗当前生命', pct(first));
        show('附伤 / 总耗血', pct(second));
        break;
      case '你将起身歌唱':
        show('入场行动提前', pct(first));
        show('全队速度', '+' + pct(second));
        break;
      case '让告别，更美一些':
        show('忆灵消失 · 行动提前', pct(first));
        break;
      case '焚影':
        show('首次召唤回能', '+' + first);
        break;
      case '花儿不会忘记':
        show('忆灵暴击伤害', '+' + pct(first));
        break;
      case '相抗':
      case '谐乐静默之后':
      case '黑夜如影随行':
        acceleration(first);
        break;
      case '驶向第二次生命':
        show('击破无视防御', pct(first));
        if ((weak?.total ?? input.break_dmg) >= 1.5) {
          acceleration(second);
        } else {
          show('速度 +' + pct(second), Number.isFinite(input.break_dmg) ? '未达标' : '缺少击破特攻');
        }
        break;
      case '重返幽冥':
        show('固定驱散概率', pct(first));
        break;
      case '灵钥':
      case '新手任务开始前':
        show('额外回能', '+' + first);
        break;
      case '忍法帖•缭乱破魔':
        show('入场回能', '+' + first);
        show('行动提前', pct(second));
        break;
      case '幽邃':
        show('效果命中', '+' + pct(first));
        break;
      case '勿忘她的火焰':
        show('击破伤害', '+' + pct(first));
        break;
      case '长路终有归途':
        show('击破易伤', '+' + pct(first * 2));
        break;
      case '好戏开演':
        show('效果命中 ≥80%', Number.isFinite(input.effect_hit) ? pct(input.effect_hit * 100) : '面板未知');
        show('额外攻击力', cone.attack ? '+' + Number(cone.attack.toFixed(2)) : '未计入');
        break;
      case '只需等待':
      case '后会有期':
      case '匿影': {
        const silk = name === '只需等待';

        if (silk) {
          acceleration(first * 3);
        }
        const bonus = input[silk ? 'lightning_dmg' : table.skills[0].bonus] ?? 0;
        const factor = (avatar.level + offset) / (avatar.level + offset + (level + offset) * (1 - shred));
        const hit = ((atk * (silk ? second : first)) / 100) * (1 + bonus) * factor * resistFactor * (1 + enemyAmp + (silk ? dotAmp : 0));

        show(silk ? '游丝 · 每回合' : '附加伤害 · 未暴击', String(Math.round(hit)));
        break;
      }
    }
  }
  if (cone?.teamRes) {
    coneEffects.push({ label: '全队 · 全属性抗性', value: '+' + Number((cone.teamRes * 100).toFixed(2)) + '%' });
  }
  if (cone?.mitigation) {
    coneEffects.push({ label: cone.healLost ? '全队 · 前五回合减伤' : '自身受击减伤', value: Number((cone.mitigation * 100).toFixed(2)) + '%' });
  }
  if (cone?.healHp || cone?.healAtk || cone?.healLost) {
    if (!Number.isFinite(input.heal_rate ?? 0) || (input.heal_rate ?? 0) < 0) {
      return '治疗加成异常，请刷新面板。';
    }
    const raw = cone.healAtk ? atk * cone.healAtk : hp * (cone.healHp + cone.healLost * 0.5);

    coneEffects.push({ label: cone.healLost ? '自身回复示例' : '自身单次回复', value: String(Math.round(raw * (1 + (input.heal_rate ?? 0)))) });
    notes.push('仅计面板治疗加成，不计溢出与受治疗加成。');
  }
  if (battle && avatar.id === 1408 && table?.destruction?.attack?.[(avatar.passiveLevel ?? 0) - 1]) {
    battle.lines.push({
      label: '变身攻击力',
      value: Math.round(atk + table.destruction.attack[avatar.passiveLevel! - 1] * input.atkBase).toLocaleString('en-US')
    });
  }
  if (cone?.bloodCost) {
    coneEffects.push({ label: '血仇 · 光锥生命消耗', value: String(Number(cone.bloodCost.toFixed(2))) });
    if (cone.bloodBonus) {
      notes.push('血仇期间单次光锥消耗超过 500，战技及终结技另增伤 ' + Number((cone.bloodBonus * 100).toFixed(2)) + '%。');
    }
  }
  if (cone?.cost) {
    coneEffects.push({ label: '生命上限', value: String(Math.round(hp)) }, { label: '单次生命消耗', value: String(Number(cone.cost.toFixed(2))) });
  }
  if (cone?.burnDef) {
    const fire = input.fire_dmg ?? 0;

    if (!Number.isFinite(fire) || fire < 0) {
      return '火属性增伤异常，请刷新面板。';
    }
    const tick = def * cone.burnDef * (1 + fire) * defense * resistFactor;

    coneEffects.push({ label: '灼烧 · 每回合', value: String(Math.round(tick)) }, { label: '两回合合计', value: String(Math.round(tick * 2)) });
  }
  if (cone?.shieldHp) {
    coneEffects.push(
      { label: '无盾受击 · 个人盾', value: String(Math.round(hp * cone.shieldHp * (1 + (guard?.bonus ?? 0)))) },
      { label: '持盾时减伤', value: Number((cone.reduction * 100).toFixed(2)) + '%' }
    );
  }
  if (shield?.before !== undefined) {
    coneEffects.push({ label: '原单次护盾', value: String(shield.before) }, { label: '额外防御', value: '+' + Number((cone?.defense ?? 0).toFixed(2)) });
  }
  if (guardCone?.defense && (matrix || table?.dragon)) {
    coneEffects.push({ label: '防御力 · 仅面板', value: '+' + Number(guardCone.defense.toFixed(2)) });
    notes.push('防御提升不影响该角色的技能伤害和护盾。');
  }
  const ice = table?.iceGuard ? iceState(avatar, table.iceGuard, unlocked, def, guard?.bonus ?? 0) : undefined;

  if (ice) {
    notes.push(...ice.notes);
  }
  const dragon = table?.dragon ? dragonState(avatar, table.dragon, unlocked, atk, guard?.bonus ?? 0, comrade ?? 3000) : undefined;

  if (dragon) {
    notes.push(...dragon.notes);
  }
  const breakVulnerability = cone?.utility?.name === '长路终有归途' ? (cone.utility.first * 2) / 100 : 0;
  const breakBonus = cone?.utility?.name === '勿忘她的火焰' ? cone.utility.first / 100 : 0;
  const direct = new Map<string, number>();
  const totals: { index: number; title: string; expected: number }[] = [];

  const skills: SkillTable['skills'] = [...(table?.skills ?? [])];

  if (marchFollow(avatar.id, unlocked)) {
    skills.push({ slot: 't', title: '二魂 · 白刃耀雪舞骇浪', bonus: 'imaginary_dmg', soulOnly: true, follow: true, rates: [60] });
    notes.push('二魂 · 师父普攻或战技命中后，单列一次攻击力 60% 的虚数追击。每回合至多一次。');
  }
  if (master && table?.huntBoost) {
    const effect = marchMaster(avatar, table, master, marchFollow(avatar.id, unlocked));

    if (typeof effect === 'string') {
      return effect;
    }
    skills.push(...effect.skills);
    notes.push(...effect.notes);
    if (masterSpeed) {
      notes.push('一魂 · 师父在场，三月七速度提高基础速度的 10%。');
    }
  } else if (table?.huntBoost) {
    notes.push('未指定师父，未计命途效果。指令后可加「师父景元」等角色名。');
  }
  voidSoul?.apply(skills);
  harmonySoul?.apply(skills);
  if (memory) {
    skills.push(...memory.extraRows);
  }
  if (avatar.id === 1105 && unlocked === 6 && avatar.talent?.a) {
    if (!(hp > 0 && Number.isFinite(hp))) {
      return '娜塔莎六魂需要生命上限，请刷新面板。';
    }
    skills.push({ slot: 't', additional: true, title: '六魂 · 普攻附伤', bonus: 'physical_dmg', soulOnly: true, rates: [40], hpRates: [40] });
  }
  if (erudition && table) {
    appendEruditionSkills(skills, table, avatar, unlocked);
  }
  if (destructive && table) {
    appendDestructionSkills(skills, table, avatar);
  }

  if (hunt) {
    appendHuntSkills(skills, avatar, unlocked);
  }

  if (avatar.id === 1404 && unlocked) {
    const primary = skills.find(s => s.form === 'vendetta' && !s.side);

    if (primary) {
      for (const [i, s] of skills.entries()) {
        if (s.form === 'vendetta' && s.side) {
          skills[i] = { ...s, title: '弑神登神 · 其余每人', rates: primary.rates };
        }
      }
    }
  }

  if (avatar.id === 1401 && unlocked >= 6) {
    const ult = skills.find(s => s.slot === 'q');

    if (ult) {
      skills[skills.indexOf(ult)] = { ...ult, title: '终结技 · 三人以上每人' };
      skills.push({ ...ult, title: '终结技 · 两人每人', action: 'two', soulOnly: true }, { ...ult, title: '终结技 · 单人', action: 'one', soulOnly: true });
    }
  }
  if (avatar.id === 1510 && unlocked >= 6) {
    const ult = skills.find(s => s.slot === 'q');

    if (ult) {
      for (const action of ['judge', 'siege']) {
        skills.push({ ...ult, action, title: (action === 'judge' ? '裁决' : '歼破') + ' · 六源能额外脉冲', rates: ult.rates.map(() => 160), soulOnly: true });
      }
    }
  }
  if (matrix?.crit && unlocked >= 6) {
    const ultimate = skills.find(s => s.slot === 'q');

    if (ultimate) {
      skills.push({ ...ultimate, title: '六魂 · 满累计上限', soulOnly: true, rates: ultimate.rates.map(n => n + 240) });
    }
  }
  if (avatar.id === 1222 && unlocked >= 6 && table) {
    skills.push({ slot: 't', title: '六魂 · 四段集火', bonus: 'fire_dmg', additional: true, soulOnly: true, rates: [200] });
  }
  if (avatar.id === 1106 && unlocked >= 6) {
    skills.push({ slot: 't', title: '六魂 · 每次攻击后附伤', bonus: 'ice_dmg', additional: true, soulOnly: true, rates: [40] });
  }
  let seaDots = 0,
    seaLayers = 0;

  for (const skill of skills) {
    if (cipher?.targets === 1 && skill.cipher === 'adjacent') {
      continue;
    }
    if (skill.tiles && !studySoul?.tileAtk) {
      continue;
    }
    if (avatar.id === 1510 && skill.action && !table?.study?.judge?.[(avatar.passiveLevel ?? 0) - 1]) {
      continue;
    }
    if (skill.action === 'seal' && !table?.weakness?.amp[(avatar.talent?.q ?? 0) - 1]) {
      continue;
    }
    if (
      skill.spiritHit &&
      (!table?.study?.ignore?.[(avatar.passiveLevel ?? 0) - 1] ||
        !avatar.musicianTalent ||
        !table?.study?.amp?.[avatar.musicianTalent - 1] ||
        !avatar.passiveLevel)
    ) {
      continue;
    }
    const lv =
      skill.memoLevel ??
      (skill.spiritHit
        ? avatar.musicianSkill
        : skill.soulOnly && !skill.counterLevel && skill.slot === 't'
          ? 1
          : skill.slot === 't'
            ? avatar.passiveLevel
            : avatar.talent?.[skill.slot]);

    if (!lv || !Number.isInteger(lv) || !skill.rates[lv - 1]) {
      continue;
    }
    if (butterfly && skill.slot === 'q' && low !== skill.title.includes('低血量')) {
      continue;
    }
    if ((skill.hell && !hell) || (skill.trans && !transReady)) {
      continue;
    }
    if (skill.requiresSpark && !avatar.aidTraces?.spark) {
      continue;
    }
    const dot = !!skill.dot;
    const asUlt = !dot && (skill.slot === 'q' || (avatar.id === 1308 && unlocked >= 6) || (avatar.id === 1220 && unlocked === 6 && skill.slot === 't'));

    if (avatar.id === 1408 && skill.form && !table?.destruction?.attack?.[(avatar.passiveLevel ?? 0) - 1]) {
      continue;
    }
    if (avatar.id === 1404 && skill.form && !table?.destruction?.enter?.[(avatar.passiveLevel ?? 0) - 1]) {
      continue;
    }
    const phase = battle?.skill(skill);
    const skillResist = resistFactor + (phase?.pierce ?? 0) + (skill.slot === 'q' ? (debuff?.ultPen ?? 0) : 0);
    const scale = dot ? (debuff?.dotFactor ?? 1) : (debuff?.factor ?? 1) * (phase?.scale ?? 1) * (1 + (phase?.truth ?? 0));
    const source = skill.detonate;

    if (source?.slot === 't' && !avatar.thornsTrace) {
      continue;
    }
    const triggerLv = source?.slot === 't' ? avatar.passiveLevel : source ? avatar.talent?.[source.slot] : undefined;
    const triggerName = source?.slot === 't' ? '追击' : source?.slot === 'e' ? '战技' : '终结技';
    const fraction = source ? source.rates[(triggerLv ?? 0) - 1] : 1;

    if (!fraction) {
      continue;
    }
    const trigger = source ? triggerName + ' Lv.' + triggerLv + ' 引爆 ' + Number((fraction * 100).toFixed(4)) + '%' : undefined;
    const qi = (avatar.talent?.q ?? 0) - 1;
    const ei = (avatar.talent?.e ?? 0) - 1;

    if ((skill.ultRate && !skill.ultRate[qi]) || (skill.ultCd && !skill.ultCd[qi]) || (skill.debt && !skill.debt[ei])) {
      continue;
    }
    const flying = avatar.id === 1220 && avatar.feixiaoTrace;
    const tracedFollow = traceFollow(avatar, skill.slot);
    const follow =
      !skill.assist &&
      !skill.spiritHit &&
      !skill.memoLabel &&
      !skill.additional &&
      !dot &&
      (skill.slot === 't' || !!skill.follow || tracedFollow || (avatar.id === 1507 && asUlt && unlocked >= 2));
    const debt = tracedFollow && avatar.id === 1112 ? table?.skills.find(s => s.debt)?.debt : skill.debt;

    if (tracedFollow && avatar.id === 1112 && !debt?.[ei]) {
      return '透支普攻需要负债证明的战技等级，请刷新托帕面板。';
    }
    const ten = soul >= 4 && skill.title === '盲注 · 七段集火';
    const sevenHits = seven && skill.slot === 'e';
    const tenDance = danceSoul >= 4 && skill.breakUnits === 11.25;

    if (skill.huntHits && (!table?.huntBoost?.[ti] || (skill.afterUlt && !table.skills.find(s => s.slot === 'q')?.rates[qi]))) {
      continue;
    }
    const traceRatio = skill.focus && avatar.nihilityTraces?.includes('雷心') ? 150 : 0;
    const soulRatio = avatar.id === 1410 && unlocked >= 6 && dot && skill.slot === 'q' ? 20 : 0;
    const rawRatio =
      (phase?.add ?? 0) +
      traceRatio +
      soulRatio +
      (avatar.id === 1507 && asUlt && unlocked >= 6 ? 1.5 : 1) *
        ((phase?.ratio ?? 1) * skill.rates[lv - 1] * (skill.huntHits ?? 1) * (ten ? 10 / 7 : tenDance ? 2 : sevenHits ? 7 / 5 : 1) +
          (skill.ultRate?.[qi] ?? 0)) *
        fraction;
    const cost = skill.toughness;
    const ratio = Number((rawRatio + (cost && burn ? burn.direct(cost) : 0)).toFixed(7));
    const key = butterfly ? 'pyroDmg' : skill.bonus;

    if (reaction && key !== (pyro ? 'pyroDmg' : 'cryoDmg')) {
      continue;
    }
    const basic = skill.slot !== 'a' ? 0 : /重击|瞄准|蓄力/.test(skill.title) ? weapon.charged : /下落/.test(skill.title) ? 0 : weapon.normal;
    const baseBonus = aha
      ? joyValue
      : (input[key] ?? 0) +
        (soul >= 6 ? 1.5 : 0) +
        (skill.hell ? (hell ?? 0) / 100 : 0) +
        (skill.spirit && avatar.fightingSpirit ? 0.25 : 0) +
        (skill.huntHits ? (table?.huntBoost?.[ti] ?? 0) / 100 : 0) +
        (aid?.amp ?? 0) +
        (asUlt ? (debuff?.ultBonus ?? 0) : 0) +
        (follow ? (debuff?.followBonus ?? 0) : 0) +
        (phase?.amp ?? 0) +
        loomBonus +
        (xueyi && unlocked && skill.slot === 't' ? 0.4 : 0) +
        (skill.highToughness && avatar.bearingTrace ? 0.1 : 0) +
        (skill.selfBonus?.[lv - 1] ?? 0) / 100 +
        extra +
        basic +
        (skill.slot === 't' ? 0 : weapon[skill.slot]);
    const coneSlot = dot ? 'dot' : skill.assist ? 'e' : asUlt ? 'q' : skill.follow && (skill.slot === 'e' || avatar.id === 1201) ? 't' : skill.slot;
    const personalJoy = !aha ? 0 : cone?.joyCone?.name === '今日好手气' ? 2 : cone?.joyCone?.name === '未来，有我们一起' ? 1 : 0;
    const innate =
      baseBonus +
      (phase?.life === 1.5 ? (cone?.bloodBonus ?? 0) : 0) +
      (personalJoy * (cone?.joyCone?.first ?? 0)) / 100 +
      ((skill.memoLabel && skill.slot === 't') ||
      (skill.additional && (skill.masterHit || table?.aid || hunt || destructive || erudition || voidSoul || care?.abundance))
        ? 0
        : (cone?.[coneSlot] ?? 0)) +
      (follow && (skill.slot === 'q' || (skill.slot === 'a' && avatar.id !== 1201) || (asUlt && avatar.id === 1220)) ? (cone?.follow ?? 0) : 0);
    const transRate =
      (memory?.rate(skill) ?? 0) +
      (voidSoul?.slow(skill) ? 0.3 : 0) +
      (skill.trans ? (transCrit ?? 0) / 100 : 0) +
      ((skill.hell && unlocked >= 2) || (avatar.id === 1221 && unlocked === 6 && skill.slot === 'q') ? 0.15 : 0);
    const commandFollow = avatar.id === 1101 && skill.follow && avatar.aidTraces?.command;
    const followRate = commandFollow ? Math.max(0, input.crit_rate) : rate;
    const hitRate = dot
      ? 0
      : skill.concerto
        ? 1
        : Math.min(1, followRate + (commandFollow ? (cone?.crit ?? 0) : 0) + transRate + (skill.slot === 'q' ? weapon.qCrit : 0));
    const bonus = innate + yelan + (elements.has(key) ? swirl : 0);
    const skillCd = skill.concerto
      ? unlocked === 6
        ? 6
        : 1.5
      : cd +
        (phase?.critical ?? 0) +
        (baseAid?.critDmg ?? 0) +
        (skill.afterUlt && unlocked >= 6 ? 0.5 : 0) +
        (flying && follow ? 0.36 : 0) +
        (avatar.id === 1112 && unlocked && follow ? 0.5 : 0) +
        (guard?.cd ?? 0) +
        (soul ? 0.2 : 0) +
        (skill.trans && hpOnly ? ((transBoost ?? 0) * 5) / 100 : 0) +
        (skill.ultCd?.[qi] ?? 0) / 100;
    const critDamage = skill.concerto
      ? skillCd
      : skillCd +
        (skill.memoPet && cone?.utility?.name === '花儿不会忘记' ? cone.utility.first / 100 : 0) +
        (phase?.hits?.weighted(bonus) ?? 0) +
        (aid?.critDmg ?? 0) -
        (baseAid?.critDmg ?? 0) +
        (cone?.cd ?? 0) +
        (asUlt ? (cone?.ultCrit ?? 0) : 0);

    if (!Number.isFinite(innate) || innate < -1) {
      continue;
    }
    const atkRatio = hpOnly || defOnly || aha || (avatar.id === 1105 && skill.soulOnly) ? 0 : ratio;
    const bladeHp =
      avatar.id === 1205 && unlocked ? (skill.lost || (enhanced && skill.hell && skill.slot === 'a') ? 135 : skill.slot === 't' && unlocked === 6 ? 50 : 0) : 0;
    const hpRatio = Number((bladeHp + (hpOnly ? ratio : (skill.hpRates?.[lv - 1] ?? 0)) + (skill.lost?.[lv - 1] ?? 0) * 0.9).toFixed(6));
    const transAtk = skill.trans && !hpOnly ? (input.atkBase * (transBoost ?? 0)) / 100 : 0;
    const scaled = (attack: number) => skill.action === 'rain' && accumulated
        ? (accumulated * ratio) / 100
        : aha
          ? (joyBase[avatar.level - 1] * (1 + 100 / 260) * (1 + (joySoul?.laugh ?? 0)) * ratio) / 100
          : defOnly
            ? (def * ratio) / 100
            : (((attack + transAtk + (phase?.atk ?? 0)) * atkRatio + (hpRatio ? hp * hpRatio * (phase?.life ?? 1) : 0)) / 100) *
              (skill.highToughness ? 0.9 : 1);
    const defExtra = skill.slot === 'q' && !skill.dragon && cone?.ultDef ? cone.ultDef * def : 0;
    const defRatio = skill.defRates?.[lv - 1] ?? (avatar.id === 1001 && unlocked >= 4 && skill.slot === 't' ? 30 : fireSoul ? (skill.soulDef ?? 0) : 0);
    const baseHit =
      defExtra +
      (defRatio ? (def * defRatio) / 100 : 0) +
      scaled(atk + (skill.concerto ? (aid?.concert ?? 0) : 0) + (!dot && skill.slot === 'e' && !follow && !skill.masterHit ? (cone?.skillAttack ?? 0) : 0));
    const innateIgnore = shred + (phase?.ignore ?? 0) + (skill.naturalIgnore ?? 0);
    const staticDefense = innateIgnore ? (avatar.level + offset) / (avatar.level + offset + (level + offset) * (1 - innateIgnore)) : defense;
    const ignore =
      innateIgnore +
      (skill.memoPet && cone?.utility?.name === '致长夜的星光' ? cone.utility.first / 100 : 0) +
      (aha && cone?.joyCone?.name === '欢迎来到银河城' ? cone.joyCone.first / 100 : 0) +
      (cone?.shred ?? 0) +
      (cone?.[dot ? 'dotIgnore' : 'allIgnore'] ?? 0) +
      (follow || asUlt ? (cone?.ignore ?? 0) : 0) +
      (asUlt ? (cone?.ultIgnore ?? 0) : 0) +
      (follow ? (cone?.followIgnore ?? 0) : 0);
    const effectiveDefense = ignore ? (avatar.level + offset) / (avatar.level + offset + (level + offset) * (1 - ignore)) : defense;
    const stateAmp = enemyAmp + (phase?.enemy ?? 0) + (debt?.[ei] ?? 0) / 100 + (dot ? dotAmp : asUlt ? ultAmp : 0);
    const coneAmp =
      (aha && cone?.joyCone?.name === '菇菇嘎嘎历险记' ? cone.joyCone.first / 100 : 0) + (cone?.vulnerable ?? 0) + (dot ? (cone?.dotAmp ?? 0) : 0);
    const soloAmp = (withTeamAmp ? (dot ? (voidSoul?.dotTaken ?? 0) : 0) : stateAmp) + coneAmp;
    const vulnerability = stateAmp + coneAmp;
    const unreacted = baseHit * (1 + bonus) * effectiveDefense * skillResist * scale * (1 + vulnerability);
    const solo =
      baseHit *
      (1 + innate) *
      effectiveDefense *
      (1 - soloResist + (phase?.pierce ?? 0) + (skill.slot === 'q' ? (debuff?.ultPen ?? 0) : 0)) *
      scale *
      (1 + soloAmp) *
      multiplier *
      (1 + hitRate * critDamage);
    const participants = source && (enhanced || source.slot === 'e' || avatar.tortureTrace) ? allies : [];
    const allyBase = participants.reduce((sum, a) => sum + a.value, 0) * fraction * resistFactor;
    const contributions = participants.length
      ? [
          { name: '自身触电', amount: Math.round(unreacted) },
          ...participants.map(a => ({ name: a.label, amount: Math.round(a.value * fraction * resistFactor * (1 + vulnerability)) }))
        ]
      : undefined;
    const units =
      (skill.breakUnits ?? 0) * (tenDance ? 2 : 1) + (partner && skill.slot === 'e' ? Number(seven) + Number(!!avatar.harmonyTraces?.toughness) : 0);
    const extraBreak =
      units && dance
        ? dance.hit(units, follow, breakDefense(ignore, dance.ignore), resistFactor, vulnerability + breakVulnerability) * (1 + breakBonus + foxAmp)
        : cost && burn
          ? burn.superHit(cost, breakDefense(ignore, burn.ignore), skillResist, unlocked === 6)
          : 0;
    const baselineBreak =
      units && dance
        ? dance.hit(units, follow, breakDefense(innateIgnore, dance.ignore), resistFactor, stateAmp) * (1 + foxAmp)
        : cost && originalBurn
          ? originalBurn.superHit(cost, breakDefense(innateIgnore, originalBurn.ignore), skillResist, unlocked === 6)
          : 0;
    const staticHit =
      cost && originalBurn
        ? (originalAtk * (rawRatio + originalBurn.direct(cost))) / 100
        : defOnly
          ? (originalDef * ratio) / 100
          : scaled(originalAtk + (skill.concerto ? (baseAid?.concert ?? 0) : 0)) + (defRatio ? (originalDef * defRatio) / 100 : 0);
    const normal = unreacted * multiplier + allyBase * (1 + vulnerability);
    // 真伤不经过攻防、易伤与双暴乘区，最后与直伤一起舍入。
    const recorded = cipher && skill.cipher ? cipher.value * ((skill.cipher === 'primary' ? 0.25 : 0) + 0.75 / cipher.targets) : 0;
    const expected = normal * (1 + hitRate * critDamage) + extraBreak + recorded;

    if (unlocked && skill.slot === 'q') {
      const total = (title: string, amount: number) => totals.push({ index: rows.length + 1, title, expected: Math.round(amount) });

      if (avatar.id === 1221 && skill.title.includes('随机')) {
        total('勘破灭 · 主目标与九段集火', (direct.get('q') ?? 0) + expected * 9);
      }
      if (avatar.id === 1312) {
        total('满蓄力 · 单敌11段', expected * 11);
        total('满蓄力 · 五敌合计15段', expected * 15);
      }
      if (avatar.id === 1003 && unlocked === 6) {
        total('本体与两次追加集火', expected * 1.8);
      }
      if (avatar.id === 1008 && unlocked === 6) {
        total('主目标与两侧合计', expected * 3);
      }
    }
    if (avatar.id === 1102 && unlocked === 6 && skill.slot === 'q') {
      totals.push({
        index: rows.length + 1,
        title: enhanced ? '乱蝶 · 每次真伤' : '乱蝶 · 每次附伤估算',
        expected: Math.round(expected * (enhanced ? 0.3 : 0.15))
      });
    }

    if (!Number.isFinite(expected)) {
      continue;
    }
    if (avatar.id === 1410 && dot) {
      if (skill.slot === 't') {
        seaDots += expected;
        seaLayers++;
      } else if (seaLayers === 4) {
        const copies = unlocked >= 1 ? 2 : 1;

        const times = unlocked >= 6 ? 12 : unlocked >= 1 ? 8 : 5;
        const sum = seaDots * copies + times * expected;

        totals.push({ index: rows.length + 1, title: '常态 · 结界追加 ' + times + ' 次', expected: Math.round(sum) });
        notes.push('按四种状态各' + copies + '层、裂伤封顶及结界追加 ' + times + ' 次估算。超过自身层数的触发由队友补足，不含队友伤害。');
        if (avatar.nihilityTraces?.includes('盛会的泡沫')) {
          totals.push({ index: rows.length + 1, title: '盛会的泡沫 · 引爆 150%', expected: Math.round(sum * 1.5) });
          notes.push('引爆与常态结算分列，均不含终结技直伤。');
        }
      }
    }
    if (rail && !dot) {
      direct.set(skill.slot, expected);
    }
    if (source) {
      const hit = direct.get(source.slot);

      if (hit !== undefined) {
        totals.push({ index: rows.length + 1, title: triggerName + '直伤与引爆合计', expected: Math.round(hit + expected) });
      }
    }
    rows.push({
      dot,
      trigger,
      triggerSlot: source?.slot,
      slot: skill.slot,
      contributions,
      title:
        cipher && skill.cipher
          ? skill.cipher === 'primary'
            ? '终结技 · 主目标'
            : '终结技 · 每个相邻目标'
          : contributions
            ? skill.title.split(' · ')[0] + ' · 队伍'
            : ten
              ? '盲注 · 十段集火'
              : sevenHits
                ? '战技 · 七段集火'
                : tenDance
                  ? '共舞者 · 十段集火'
                  : skill.title,
      lv,
      ratio,
      hpRatio,
      atkRatio,
      defExtra,
      defRatio,
      bonus,
      effectiveDefense,
      vulnerability,
      hitRate,
      critDamage: dot ? 0 : critDamage,
      additional: skill.additional,
      masterHit: skill.masterHit,
      memoLabel: skill.memoLabel,
      memoPet: skill.memoPet ?? skill.spiritHit,
      soulOnly: skill.soulOnly,
      superBreak: cost || (units && dance) ? Math.round(extraBreak) : undefined,
      trueDamage: cipher && skill.cipher ? recorded : phase?.truth ? Math.round((expected * phase.truth) / (1 + phase.truth)) : undefined,
      solo: Math.round(solo + extraBreak + recorded),
      baseline: cone
        ? Math.round(
            staticHit *
              (1 + baseBonus) *
              staticDefense *
              skillResist *
              scale *
              (1 + stateAmp) *
              (1 +
                (dot ? 0 : skill.concerto ? 1 : Math.min(1, (commandFollow ? followRate : originalRate) + transRate)) *
                  (skillCd + (phase?.hits?.weighted(baseBonus) ?? 0))) +
              baselineBreak +
              recorded +
              participants.reduce((sum, a) => sum + a.baseline, 0) * fraction * resistFactor * (1 + stateAmp)
          )
        : Math.round(unreacted * (1 + hitRate * critDamage) + allyBase * (1 + stateAmp) + baselineBreak + recorded),
      normal: Math.round(normal + extraBreak + recorded),
      critical: dot ? null : Math.round(normal * (1 + critDamage) + extraBreak + recorded),
      expected: Math.round(expected)
    });
  }
  if (dotTeam && !rows.some(r => r.contributions)) {
    return '缺少可核对的引爆倍率，请刷新卡芙卡面板。';
  }
  if (rail) {
    const limits: Record<number, string> = {
      1015: unlocked === 6 ? '回路连接分列首击至满三层的单次战技。' : '回路连接分列首击、第二击和第三击起的单次战技。队友攻击后消耗一点充能追击。',
      1406: cipher
        ? '手填记录值 ' + cipher.value + ' · ' + cipher.targets + ' 个目标。主目标独享 25%，余下 75% 均分。真伤不暴击。未计战技临时加攻。'
        : '老主顾按追击一次。终结技主目标含两段直伤，未计记录真伤与战技临时攻击增益。',
      1321: '终结技按单敌计算。追击单段与集火分列，超击破按结界生效估算。',
      1504: '终结技仅列首段。强化追击按天赋加一次婪酣额外伤害，未计转火。',
      1403: unlocked ? '按生命上限计算。普攻主目标与相邻分列，结界按单个敌人受击计算。' : '按生命上限计算，追击按队友施放终结技后单次命中。未计结界附加伤害。',
      1304: '终结技计入惊惶暴伤，其余按未惊惶计算。盲注单段与集火不叠加。',
      1305: '追击按成功触发一次计算，未按负面效果数量折算概率。',
      1220: avatar.feixiaoTrace ? '解形 · 终结技按上限并视作追击，追击暴伤 +36%。仅雷狩计天赋增伤。' : '未确认解形。终结技按最高倍率，仅雷狩本次计入天赋增伤。',
      1223: '猎物追击单列，未计附加伤害、额外行迹及终结技触发的追击合计。',
      1221: unlocked ? '勘破灭按九段全部命中同一目标估算，未计相邻伤害。' : '勘破含终结技暴伤，灭的六次随机攻击只列单段，未计相邻伤害。',
      1222: '浮元群攻和额外单体分列，额外攻击可能命中其他目标。',
      1314: unlocked ? '收债人附伤按命中单个敌人一次计算，未并入追击。' : '强化追击含终结技倍率提升，未计当品暴伤和收债人附伤。',
      1112: avatar.topazTrace
        ? '透支 · 普攻视为追击，含负债证明。强化账账含终结技倍率与暴伤。'
        : '战技与账账按负债证明计算，强化含终结技倍率与暴伤。普攻未计透支。',
      1107: unlocked ? '标记额外伤害与战技本体分列。' : '标记额外伤害与战技本体分列，反击不计终结技强化。',
      1008: '未计天赋随已损失生命值变化的增伤。',
      1109: unlocked ? '未计天赋附加伤害。' : '仅普通战技，不计天赋附加伤害。',
      1312: unlocked ? '总伤按减防状态与单段条件折算，不计冻结附伤。' : '终结技仅单段，不计冻结附加伤害。',
      1214: '追击单段与三段集火为两种情形，不叠加。未计削韧增伤。',
      1301: '普通攻击与酒花奔涌分列，酩酊易伤仅作用于击破。',
      1206: '未计剑势附加伤害和终结技攻击增益。',
      1209: '追击按触发后单次计算，不计触发概率和智剑连心双暴增益。'
    };

    if (limits[avatar.id]) {
      notes.push(limits[avatar.id]);
    }
  }
  if (avatar.id !== 1009 && rows.some(r => r.dot)) {
    notes.push(
      avatar.id === 1307
        ? enhanced
          ? '强化奥迹全层数无视 20% 防御，仅计自然结算，不计基础揭露、减防和邻伤。'
          : '奥迹按不同层数自然结算，7 层起无视 20% 防御。不计减防、揭露及邻伤。'
        : avatar.id === 1111
          ? '裂伤取攻击倍率上限，实际基础值不超过目标生命上限的 24%。' + (state ? '' : '未计终结技易伤。')
          : avatar.id === 1103
            ? unlocked
              ? '触电按战技单回合计算，天赋附伤按一次攻击单列。'
              : '触电按战技单回合计算，未计天赋附加伤害。'
            : avatar.id === 1218
              ? state
                ? '烬煨按已有层数计算，不新增层数。'
                : '烬煨按单回合计算，不计烬煨易伤和终结技易伤。'
              : avatar.id === 1109
                ? '灼烧仅计自身单回合伤害。'
                : avatar.id === 1108
                  ? state
                    ? '风化按单回合一层或五层分别计算。'
                    : '风化按单回合一层或五层分别计算，未计终结技易伤。'
                  : avatar.id === 1005
                    ? dotTeam
                      ? withTeamAmp
                        ? '按已有满层及终结技生效估算，不计队友光锥、减抗或额外星魂倍率。'
                        : '队友按面板计算，未计临时光锥增益及额外易伤。'
                      : '仅计自身触电，引爆与直伤分列。未计其他持续效果。'
                    : state
                      ? '仅计自身灼烧，按命中前的吞火层数计算，不追加新层数。'
                      : '仅计自身灼烧，引爆与直伤分列。未计吞火易伤。'
    );
    notes.push('假设状态已命中，持续伤害与引爆不暴击。');
  }
  if ([1204, 1013, 1003].includes(avatar.id) && rows.some(r => r.slot === 't')) {
    notes.push(
      avatar.id === 1204
        ? '神君按单段或十段全中同一目标分别估算，不叠加两行。'
        : avatar.id === 1013
          ? '目标生命值降至一半或以下，计算一次追击对单体的伤害。'
          : '击破充能满 3 点，计算一次追击对单体的伤害。'
    );
  }
  const coneBreakIgnore = cone?.utility?.name === '驶向第二次生命' ? cone.utility.first / 100 : 0;
  const sealIgnore = avatar.id === 1317 && unlocked ? 0.15 : 0;
  const weakness =
    weak && table?.weakness
      ? weaknessRows(
          avatar,
          table.weakness,
          weak,
          unlocked,
          breakDefense(sealIgnore + shred + (cone?.shred ?? 0) + (cone?.allIgnore ?? 0), weak.ignore + coneBreakIgnore),
          resistFactor,
          enemyAmp + (cone?.vulnerable ?? 0),
          atk,
          breakDefense(sealIgnore + shred + (cone?.shred ?? 0) + (cone?.allIgnore ?? 0), weak.total >= 2.5 && weak.sets?.cavalry ? 0.25 : weak.ignore)
        )
      : undefined;

  const weakBase =
    weak && table?.weakness && cone
      ? weaknessRows(
          avatar,
          table.weakness,
          weak,
          unlocked,
          breakDefense(shred + sealIgnore, weak.ignore),
          resistFactor,
          enemyAmp,
          originalAtk,
          breakDefense(shred + sealIgnore, weak.total >= 2.5 && weak.sets?.cavalry ? 0.25 : weak.ignore)
        )
      : undefined;
  const weakDirect = avatar.id === 1222 ? rows.find(r => r.slot === 'q') : avatar.id === 1301 ? rows.find(r => r.title.startsWith('酒花奔涌')) : undefined;
  const weakTotals = weakDirect ? weakness?.rows[0]?.amounts.map(v => v + weakDirect.expected) : undefined;

  if (weakness && !weakness.rows.length) {
    notes.push('缺少击破来源技能等级，未估算击破伤害。');
  }
  if (!rows.length) {
    if (
      !battle?.lines.length &&
      !matrix?.lines.length &&
      !shield &&
      !ice?.lines.length &&
      !dragon?.lines.length &&
      !aid?.effects.some(effect => effect.value !== '—')
    ) {
      return '暂时没有可核对的技能倍率或等级，请查看角色面板。';
    }
    notes.push('缺少攻击技能等级，仅展示可核对的辅助效果。');
  }

  return {
    game,
    cipher,
    accumulated,
    master,
    ice,
    dragon,
    matrix,
    comrade,
    yukong,
    joyBase: joyBase[avatar.level - 1],
    elation: elation(avatar, {
      soul: joySoul,
      record: cipher?.kind === 'aha' ? cipher : undefined,
      allIgnore: cone?.allIgnore ?? 0,
      baseline: { rate: originalRate, cd, vulnerable: enemyAmp },
      enemy: level,
      rate,
      cd: cd + (cone?.cd ?? 0),
      vulnerable: enemyAmp + (cone?.vulnerable ?? 0),
      resistFactor,
      cone: cone?.joyCone
    }),
    destruction: battle ? { title: battle.title, extra: battle.extra, lines: battle.lines } : care?.abundance,
    debuff,
    aid,
    harmony,
    support,
    loom,
    weakness,
    weakBase,
    weakTotals,
    dance: dance?.summary,
    burn: burn && originalBurn ? { ...burn.summary, before: originalBurn.total, previous: originalBurn.scale, previousIgnore: originalBurn.ignore } : undefined,
    hpOnly,
    coneEffects,
    defOnly,
    def,
    shield,
    hp,
    heals,
    totals,
    allies,
    ampTotals: withTeamAmp
      ? {
          direct: enemyAmp + (cone?.vulnerable ?? 0),
          dot: enemyAmp + dotAmp + (cone?.vulnerable ?? 0) + (cone?.dotAmp ?? 0),
          ultimate: enemyAmp + ultAmp + (cone?.vulnerable ?? 0)
        }
      : undefined,
    team,
    resistFactor,
    notes,
    stance: version + mode,
    reaction,
    multiplier,
    butterfly,
    atk,
    crit: rate,
    cd: cd + (aid?.critDmg ?? 0) + (guard?.cd ?? 0) + (soul ? 0.2 : 0) + (cone?.cd ?? 0),
    coneMode,
    rows,
    level,
    resist,
    defense
  };
}
export type DamageReport = Exclude<ReturnType<typeof damage>, string>;
