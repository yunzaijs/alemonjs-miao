import { srTableName } from './srNames';
import { tables } from './damageTables';
import data from '@src/assets/sr/coneBattle.json';
import type { ProfileAvatar } from './enka';
import { loadSrCharacter } from './srData';

type Stat = 'followIgnore' | 'atk' | 'crit' | 'cd' | 'vulnerable' | 'bonus' | 'basic' | 'skill' | 'ult' | 'ultCrit' | 'follow' | 'ignore' | 'allIgnore' | 'dot';
const scenarios: Record<string, { path: string; condition: string; values: Partial<Record<Stat, number[]>> }> = data;

export function hasConeScenario(actor: ProfileAvatar) {
  const name = actor.weapon?.name;
  const character = tables[actor.id]?.character;

  if (!character || (actor.name && srTableName(actor.name) !== srTableName(character))) {
    return false;
  }

  if (
    (name === '「我」的诞生' || name === '落日时起舞') &&
    !tables[actor.id]?.skills.some(s => {
      const level = s.slot === 't' ? actor.passiveLevel : actor.talent?.[s.slot];

      return !s.dot && (s.slot === 't' || s.follow) && s.rates[(level ?? 0) - 1];
    })
  ) {
    return false;
  }

  if (
    name &&
    Object.hasOwn(scenarios, name) &&
    scenarios[name].values.dot &&
    !tables[actor.id]?.skills.some(s => {
      const lv = s.slot === 't' ? actor.passiveLevel : actor.talent?.[s.slot];

      return s.dot && !s.detonate && s.rates[(lv ?? 0) - 1];
    })
  ) {
    return false;
  }

  return !!name && Object.hasOwn(scenarios, name) && scenarios[name].path === loadSrCharacter(character)?.path;
}
export function coneScenario(actor: ProfileAvatar, speed: number) {
  const weapon = actor.weapon;

  if ((weapon?.name === '「我」的诞生' || weapon?.name === '落日时起舞') && !hasConeScenario(actor)) {
    return '该光锥仅提升追加攻击，请确认角色支持追击且面板含对应技能等级。';
  }
  if (!weapon || !hasConeScenario(actor)) {
    return '当前光锥暂无适配该角色的伤害模拟，请查看静态伤害。';
  }
  const { name, affix } = weapon;

  if (!Number.isInteger(affix) || affix < 1 || affix > 5) {
    return '请先更新光锥叠影等级。';
  }
  const { condition, values } = scenarios[name];
  const night = name === '于夜色中';

  if (night && (!Number.isFinite(speed) || speed <= 0)) {
    return '缺少速度，无法计算光锥层数。';
  }
  const mole = name === '鼹鼠党欢迎你';
  const once = name === '此身为剑' || name === '到不了的彼岸';
  const layers = night
    ? Math.min(6, Math.max(0, Math.floor((speed - 100) / 10)))
    : mole
      ? new Set(tables[actor.id].skills.filter(s => s.slot !== 't' && !s.dot).map(s => s.slot)).size
      : 1;
  const base = actor.combat?.atkBase ?? 0;

  if (values.atk && (!Number.isFinite(base) || base <= 0)) {
    return '缺少基础攻击力，无法计算光锥增益。';
  }
  const hope = name === '偏偏希望无价';
  const stacks = hope ? Math.max(0, Math.min(4, Math.floor(((actor.combat?.crit_dmg ?? 0) * 100 - 120 + 1e-9) / 20))) : 1;
  const gain = (key: Stat) => ((values[key]?.[affix - 1] ?? 0) * (key === 'follow' ? stacks : layers)) / 100;
  const labels: Record<Stat, string> = {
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
  const desc = (Object.keys(values) as Stat[]).map(k => labels[k] + ' +' + Number((gain(k) * 100).toFixed(2)) + '%');

  return {
    notes: [
      name +
        ' · 叠影 ' +
        affix +
        ' · ' +
        (night
          ? '速度 ' + speed.toFixed(2) + '，生效 ' + layers + ' 层'
          : condition + (mole ? '，生效 ' + layers + ' 层' : '') + (hope ? '，追击增伤 ' + stacks + ' 层' : '')),
      desc.join('，')
    ],
    attack: values.atk ? gain('atk') * base : 0,
    crit: gain('crit'),
    cd: gain('cd'),
    vulnerable: gain('vulnerable'),
    a: gain('bonus') + gain('basic'),
    e: gain('bonus') + gain('skill'),
    q: gain('bonus') + gain('ult'),
    dot: once ? 0 : gain('bonus') + gain('dot'),
    dotIgnore: once ? 0 : gain('allIgnore'),
    followIgnore: gain('followIgnore'),
    follow: gain('follow'),
    t: gain('bonus') + gain('follow'),
    allIgnore: gain('allIgnore'),
    ignore: gain('ignore'),
    ultCrit: gain('ultCrit')
  };
}
