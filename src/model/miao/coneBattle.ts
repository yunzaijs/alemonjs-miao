import { marchFollow } from './hunt';
import { attacksWithUltimate, healingCone } from './healingCone';
import { harmonyEffects, harmonyTargets } from './harmony';
import { srTableName } from './srNames';
import { tables } from './damageTables';
import data from '@src/assets/sr/coneBattle.json';
import type { ProfileAvatar } from './enka';
import { loadSrCharacter } from './srData';

type Stat =
  | 'healHp'
  | 'healAtk'
  | 'healLost'
  | 'teamRes'
  | 'mitigation'
  | 'spend'
  | 'cast'
  | 'highCast'
  | 'highEnergyAtk'
  | 'spent'
  | 'spentCap'
  | 'def'
  | 'ultDef'
  | 'perDef'
  | 'defCap'
  | 'burnDef'
  | 'shieldHp'
  | 'reduction'
  | 'breakAmp'
  | 'energyBonus'
  | 'energyUlt'
  | 'ultIgnore'
  | 'skillAtk'
  | 'dotIgnore'
  | 'dotAmp'
  | 'shred'
  | 'fastShred'
  | 'followIgnore'
  | 'atk'
  | 'crit'
  | 'cd'
  | 'vulnerable'
  | 'bonus'
  | 'basic'
  | 'skill'
  | 'ult'
  | 'ultCrit'
  | 'follow'
  | 'ignore'
  | 'allIgnore'
  | 'dot';
const scenarios: Record<string, { path: string; condition: string; harmony?: number[][]; utility?: number[][]; values: Partial<Record<Stat, number[]>> }> =
  data;

export function traceFollow(actor: ProfileAvatar, slot: string) {
  return (actor.id === 1220 && actor.feixiaoTrace === true && slot === 'q') || (actor.id === 1112 && actor.topazTrace === true && slot === 'a');
}

export function hasConeScenario(actor: ProfileAvatar, soulMode = false) {
  const name = actor.weapon?.name;
  const character = tables[actor.id]?.character;

  if (!character || (actor.name && srTableName(actor.name) !== srTableName(character))) {
    return false;
  }

  if (actor.id === 1317 && name && ['智库', '别让世界静下来', '片刻，留在眼底', '氤氲麦香的梦', '偏偏希望无价'].includes(name)) {
    return false;
  }
  if (actor.id === 1404 && name && ['比阳光更明亮的', '没有回报的加冕', '鼹鼠党欢迎你'].includes(name)) {
    return false;
  }
  if (name === '重塑时光之忆' && actor.id === 1507) {
    return false;
  }
  if (name === '献给明日的色彩' && actor.id !== 1503) {
    return false;
  }
  if (name === '当第一声「阿哈」响起' && actor.id !== 1511) {
    return false;
  }
  if (name === '欢愉满溢祝福' && ![1503, 1511, 8009, 8010].includes(actor.id)) {
    return false;
  }
  if (name === '花花世界迷人眼' && actor.id !== 1501) {
    return false;
  }
  const trailblazer = actor.id === 8007 || actor.id === 8008;

  if ((name === '飞向粉色的明天' && !trailblazer) || (name === '胜利只在朝夕间' && !trailblazer && actor.id !== 1415)) {
    return false;
  }
  if (name === '梦应归于何处' && (!tables[actor.id].burn || !actor.fireModules?.armor)) {
    return false;
  }
  if (name === '这就是我啦！' && !tables[actor.id].skills.some(s => s.slot === 'q' && s.rates[(actor.talent?.q ?? 0) - 1])) {
    return false;
  }
  if (name === '于那终点再见' && (actor.id === 1315 || (actor.id === 1224 && !(soulMode && marchFollow(actor.id, actor.cons))))) {
    return false;
  }
  const targets = harmonyTargets(actor.id);

  if (name === '回到大地的飞行' && !targets.singleSkill && !targets.singleUlt) {
    return false;
  }
  if (name === '唯有香如故' && !attacksWithUltimate(actor)) {
    return false;
  }
  if (name === '金血铭刻的时代' && !targets.singleSkill && !targets.attackUlt) {
    return false;
  }
  const pursuit = name === '我将，巡征追猎';

  if (pursuit && !tables[actor.id].skills.some(s => s.slot === 'q' && !s.dot && s.rates[(actor.talent?.q ?? 0) - 1])) {
    return false;
  }
  if (
    (pursuit || name === '向着地平线的终点' || name === '烦恼着，幸福着' || name === '「我」的诞生' || name === '落日时起舞') &&
    !(soulMode && marchFollow(actor.id, actor.cons)) &&
    !(soulMode && actor.id === 1201 && actor.cons >= 4 && tables[actor.id]?.skills.some(s => s.slot === 'a' && s.rates[(actor.talent?.a ?? 0) - 1])) &&
    !tables[actor.id]?.skills.some(s => {
      const level = s.slot === 't' ? actor.passiveLevel : actor.talent?.[s.slot];

      return (
        !s.assist && !s.spiritHit && !s.dot && !s.additional && (s.slot === 't' || s.follow === true || traceFollow(actor, s.slot)) && s.rates[(level ?? 0) - 1]
      );
    })
  ) {
    return false;
  }

  if (
    name &&
    Object.hasOwn(scenarios, name) &&
    (scenarios[name].values.dot || scenarios[name].values.dotAmp) &&
    !tables[actor.id]?.skills.some(s => {
      const lv = s.slot === 't' ? actor.passiveLevel : actor.talent?.[s.slot];

      return s.dot && !s.detonate && s.rates[(lv ?? 0) - 1];
    })
  ) {
    return false;
  }

  return !!name && Object.hasOwn(scenarios, name) && scenarios[name].path === (tables[actor.id]?.joy ? '欢愉' : loadSrCharacter(character)?.path);
}
export function coneScenario(actor: ProfileAvatar, speed: number, defense = actor.combat?.def ?? 0, soulMode = false) {
  const weapon = actor.weapon;

  if ((weapon?.name === '「我」的诞生' || weapon?.name === '落日时起舞') && !hasConeScenario(actor, soulMode)) {
    return '该光锥仅提升追加攻击，请确认角色支持追击且面板含天赋等级或对应技能等级。';
  }
  if (!weapon || !hasConeScenario(actor, soulMode)) {
    return '当前光锥暂无适配该角色的伤害模拟，请查看静态伤害。';
  }
  const { name, affix } = weapon;

  if (!Number.isInteger(affix) || affix < 1 || affix > 5) {
    return '请先更新光锥叠影等级。';
  }
  const { condition, values, harmony, utility } = scenarios[name];
  const [first, second] = utility?.map(col => col[affix - 1]) ?? [];
  const hit = actor.combat?.effect_hit;
  const trick = name === '好戏开演' && hit !== undefined && hit >= 0.8;
  const care = scenarios[name].path === '丰饶' ? healingCone(actor) : undefined;

  if (typeof care === 'string') {
    return care;
  }
  const night = name === '于夜色中';

  if ((night || values.fastShred) && (!Number.isFinite(speed) || speed <= 0)) {
    return '缺少速度，无法确认光锥增益。';
  }
  const mole = name === '鼹鼠党欢迎你';
  const once = name === '此身为剑' || name === '到不了的彼岸';
  const layers = night
    ? Math.min(6, Math.max(0, Math.floor((speed - 100) / 10)))
    : mole
      ? new Set(tables[actor.id].skills.filter(s => s.slot !== 't' && !s.dot).map(s => s.slot)).size
      : 1;
  const base = actor.combat?.atkBase ?? 0;

  if ((values.atk || values.skillAtk || trick) && (!Number.isFinite(base) || base <= 0)) {
    return '缺少基础攻击力，无法计算光锥增益。';
  }
  const hope = name === '偏偏希望无价';
  const stacks = hope ? Math.max(0, Math.min(4, Math.floor(((actor.combat?.crit_dmg ?? 0) * 100 - 120 + 1e-9) / 20))) : 1;
  const energyCap = values.energyBonus ? 160 : values.energyUlt ? 180 : 0;
  const energy = energyCap ? Math.min(energyCap, loadSrCharacter(tables[actor.id].character!)?.sp ?? 0) : 0;

  if (energyCap && !(energy > 0)) {
    return '缺少角色能量上限，无法计算光锥增益。';
  }
  const gain = (key: Stat) => key === 'fastShred' && speed < 170
      ? 0
      : ((values[key]?.[affix - 1] ?? 0) * (key === 'follow' ? stacks : key === 'energyBonus' || key === 'energyUlt' ? energy : layers)) / 100;
  const defBase = actor.combat?.defBase ?? 0;

  if (values.def && (!Number.isFinite(defBase) || defBase <= 0)) {
    return '缺少基础防御力，请刷新面板。';
  }
  if ((values.def || values.perDef || values.ultDef || values.burnDef) && (!Number.isFinite(defense) || defense <= 0)) {
    return '缺少防御力，请刷新面板。';
  }
  const hp = actor.combat?.hp ?? 0;

  if ((values.shieldHp || values.healHp || values.healLost || values.spend) && (!Number.isFinite(hp) || hp <= 0)) {
    return '缺少生命上限，请刷新面板。';
  }
  const labels: Record<Stat, string> = {
    healHp: '回复生命倍率',
    healAtk: '回复攻击倍率',
    healLost: '已损生命回复',
    teamRes: '全属性抗性',
    mitigation: '减伤',
    spend: '消耗生命',
    cast: '战技及终结技增伤',
    highCast: '额外增伤',
    highEnergyAtk: '额外攻击力',
    spent: '每点能量增伤',
    spentCap: '上限',
    def: '防御力',
    ultDef: '终结技防御倍率',
    perDef: '每档增伤',
    defCap: '上限',
    burnDef: '灼烧防御倍率',
    shieldHp: '护盾生命倍率',
    reduction: '持盾减伤',
    breakAmp: '击破易伤',
    energyBonus: '增伤',
    energyUlt: '终结技增伤',
    ultIgnore: '终结技无视防御',
    skillAtk: '战技攻击力',
    dotIgnore: '持续伤害无视防御',
    dotAmp: '持续伤害易伤',
    shred: '目标减防',
    fastShred: '失窃减防',
    dot: '持续增伤',
    followIgnore: '追击无视防御',
    follow: '追击增伤',
    allIgnore: '无视防御',
    ignore: '终结技及追击无视防御',
    atk: '攻击力',
    crit: '暴击率',
    cd: '暴击伤害',
    vulnerable: '目标易伤',
    bonus: '增伤',
    basic: '普攻增伤',
    skill: '战技增伤',
    ult: '终结技增伤',
    ultCrit: '终结技暴伤'
  };
  const maxEnergy = values.highEnergyAtk || values.spent ? (loadSrCharacter(tables[actor.id].character!)?.sp ?? 0) : 0;

  if ((values.highEnergyAtk || values.spent) && !maxEnergy) {
    return '缺少能量上限，请刷新面板。';
  }
  if (values.healAtk && !(Number.isFinite(actor.combat?.atk) && (actor.combat?.atk ?? 0) > 0)) {
    return '缺少攻击力，请刷新面板。';
  }
  const spent = actor.id === 1221 ? 120 : maxEnergy;
  const ultBonus = Math.min(gain('spent') * spent, gain('spentCap'));
  const cost = values.spend ? Math.max(0, Math.min(hp - 1, hp * gain('spend'))) : 0;
  const cast = gain('cast') + (cost > 500 ? gain('highCast') : 0);
  const desc = (Object.keys(values) as Stat[])
    .filter(k => !['highCast', 'highEnergyAtk', 'cast', 'spent', 'spentCap'].includes(k))
    .map(k => labels[k] + ' +' + Number((gain(k) * 100).toFixed(2)) + '%');

  if (values.cast) {
    desc.push('本次战技及终结技增伤 +' + Number((cast * 100).toFixed(2)) + '%');
  }
  if (values.highEnergyAtk) {
    desc.push('能量上限 ' + maxEnergy + '，额外加攻 ' + (maxEnergy >= 300 ? gain('highEnergyAtk') * 100 : 0) + '%');
  }
  if (values.spent) {
    desc.push(
      tables[actor.id].skills.some(s => s.slot === 'q')
        ? '消耗 ' + spent + ' 点，终结技增伤 +' + Number((ultBonus * 100).toFixed(2)) + '%'
        : '无终结技直伤，仅计暴伤'
    );
  }
  const woven = values.perDef ? Math.min(Math.floor(defense / 100) * gain('perDef'), gain('defCap')) : 0;

  if (values.perDef) {
    desc.push('实际增伤 +' + Number((woven * 100).toFixed(2)) + '%');
  }
  if (care) {
    desc.push(
      care.vulnerable
        ? care.label.split('。').at(-1) + ' · 目标易伤 +' + Number((care.vulnerable * 100).toFixed(2)) + '%'
        : '增伤 +' + Number((care.damageBonus * 100).toFixed(2)) + '%'
    );
  }
  const bonus = (care?.damageBonus ?? 0) + gain('bonus') + gain('energyBonus') + woven;

  return {
    joyCone: scenarios[name].path === '欢愉' ? { name, first, second } : undefined,
    utility: scenarios[name].path !== '欢愉' && utility ? { name, first, second, speed } : undefined,
    harmony: harmony ? harmonyEffects(actor, harmony, affix) : undefined,
    cost,
    bloodCost: actor.id === 1404 && values.spend ? hp * 1.5 * gain('spend') : 0,
    bloodBonus: actor.id === 1404 && values.spend && cost <= 500 && hp * 1.5 * gain('spend') > 500 ? gain('highCast') : 0,
    healHp: gain('healHp'),
    healAtk: gain('healAtk'),
    healLost: gain('healLost'),
    teamRes: gain('teamRes'),
    mitigation: gain('mitigation'),
    defense: values.def ? defBase * gain('def') : 0,
    ultDef: gain('ultDef'),
    burnDef: gain('burnDef'),
    shieldHp: gain('shieldHp'),
    reduction: gain('reduction'),
    breakAmp: gain('breakAmp'),
    ultIgnore: gain('ultIgnore'),
    notes: [
      name +
        ' · 叠影 ' +
        affix +
        ' · ' +
        (night
          ? '速度 ' + speed.toFixed(2) + '，生效 ' + layers + ' 层'
          : condition +
            (energyCap ? ' · 计入 ' + energy + ' 点' : '') +
            (values.fastShred ? ' · 当前速度 ' + speed.toFixed(2) : '') +
            (mole ? '，生效 ' + layers + ' 层' : '') +
            (hope ? '，追击增伤 ' + stacks + ' 层' : '')),
      ...(harmony || !desc.length ? [] : [desc.join('，')])
    ],
    shred: gain('shred') + gain('fastShred'),
    dotAmp: gain('dotAmp'),
    skillAttack: values.skillAtk ? gain('skillAtk') * base : 0,
    attack: trick ? (base * first) / 100 : values.atk ? (gain('atk') + (maxEnergy >= 300 ? gain('highEnergyAtk') : 0)) * base : 0,
    crit: gain('crit'),
    cd: gain('cd') + (name === '在世界尽头相会吧！' && actor.id === 1511 ? first / 100 : 0),
    vulnerable: gain('vulnerable') + (care?.vulnerable ?? 0),
    a: bonus + gain('basic'),
    e: bonus + gain('skill') + cast,
    q: bonus + gain('ult') + gain('energyUlt') + cast + ultBonus,
    dot: once ? 0 : bonus + gain('dot'),
    dotIgnore: once ? 0 : gain('allIgnore') + gain('dotIgnore'),
    followIgnore: gain('followIgnore'),
    follow: gain('follow'),
    t: bonus + gain('follow'),
    allIgnore: gain('allIgnore'),
    ignore: gain('ignore'),
    ultCrit: gain('ultCrit')
  };
}
