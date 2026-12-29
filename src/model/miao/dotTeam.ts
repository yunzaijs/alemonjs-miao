import type { ProfileAvatar } from './enka';
import { tables } from './damageTables';

import { sources, teamParts } from './dotSources';

export function detonationOptions(members: ProfileAvatar[]) {
  return sources.filter(s => members.some(x => x.id === s.id && x.name === s.name)).map(s => s.name);
}

type Amplification = { all: number; dot: number; ultimate: number; label: string };
export function hasTeamAmp(team: string) {
  return sources.some(s => team.includes(s.name) && tables[s.id]?.vulnerability);
}
// Optional simulation only. No effect is inferred from equipment or a mere party slot.
export function statusAmp(actor: ProfileAvatar, state: string): Amplification | string {
  const { id, cons } = actor;
  const spec = tables[id];
  const ultimate = id === 1108 || id === 1111;
  const lv = ultimate ? actor.talent?.q : actor.passiveLevel;
  const idx = (lv ?? 0) - 1;
  const pct = spec?.vulnerability?.[idx];

  if (!pct || !Number.isInteger(lv)) {
    return '未读取到' + spec?.character + '的' + (ultimate ? '终结技' : '天赋') + '等级。';
  }
  const result = { all: 0, dot: 0, ultimate: 0, label: '' };
  const fmt = (n: number) => Number(n.toFixed(4)) + '%';
  const max = state === '队伍易伤' || state === '满层结界';

  if (ultimate) {
    if (id === 1108) {
      result.dot = pct / 100;
    } else {
      result.all = pct / 100;
    }
    result.label = spec.character + '终结技 Lv.' + lv + (id === 1108 ? ' · 2 回合持续伤害易伤 +' : ' · 3 回合全类型易伤 +') + fmt(pct);
  } else if (id === 1210) {
    const layers = max ? (cons === 6 ? 4 : 3) : Number(state[2]);

    result.all = (pct * layers) / 100;
    result.label = '桂乃芬天赋 Lv.' + lv + ' · ' + layers + ' 层吞火 · 全类型易伤 +' + fmt(pct * layers);
  } else if (id === 1218) {
    const layers = max ? (cons === 6 ? 9 : 5) : Number(state[2]);
    const value = pct + (layers - 1) * (spec.stackAmp?.[idx] ?? 0);

    result.all = value / 100;
    result.label = '椒丘天赋 Lv.' + lv + ' · ' + layers + ' 层烬煨 · 全类型易伤 +' + fmt(value);
    if (max) {
      const q = actor.talent?.q;
      const zone = spec.ultimateAmp?.[(q ?? 0) - 1];

      if (!zone || !Number.isInteger(q)) {
        return '未读取到椒丘的终结技等级。';
      }
      result.ultimate = zone / 100;
      result.label += ' · 结界 Lv.' + q + ' 终结技直伤易伤 +' + fmt(zone);
    }
  }

  return result;
}
// Each status uses its owner's stats, not the detonating character's panel.
export function teamDots(team: string, members: ProfileAvatar[], enemy: number, apply = false, shred = 0, dotBonus = 0) {
  const parts = teamParts(team);

  if (!parts.length || new Set(parts.map(x => x.replace(/\d+层$/, ''))).size !== parts.length) {
    return '引爆队伍最多 3 名队友，每名限一次。';
  }
  const result: { label: string; value: number; baseline: number; level: number; atk: number; amp?: Amplification }[] = [];

  for (const s of sources) {
    if (!team.includes(s.name)) {
      continue;
    }
    const matches = members.filter(x => x.id === s.id && x.name === s.name);

    if (matches.length !== 1) {
      return '请在同一公开展示柜中提供唯一的' + s.name + '面板。';
    }
    const actor = matches[0];
    const lv = s.slot === 't' ? actor.passiveLevel : actor.talent?.e;
    const layers = s.id === 1307 ? Number(team.match(/黑天鹅(\d+)层/)?.[1] ?? 1) : s.layers;
    const enhanced = actor.enhanced && s.id === 1307;
    const table = enhanced ? tables[s.id].enhanced : tables[s.id];
    const skill = table?.skills.find(x => x.dot && !x.detonate && x.slot === s.slot && x.layers === layers);
    const ratio = skill?.rates[(lv ?? 0) - 1];
    const atk = actor.combat?.atk;

    if (
      !skill ||
      !lv ||
      !ratio ||
      !Number.isInteger(lv) ||
      !atk ||
      !Number.isFinite(atk) ||
      atk <= 0 ||
      !Number.isInteger(actor.level) ||
      actor.level < 1 ||
      actor.level > 80
    ) {
      return '请更新' + s.name + '的等级、攻击力及' + (s.slot === 't' ? '天赋' : '战技') + '等级。';
    }
    const bonus = actor.combat?.[skill.bonus] ?? 0;

    if (!Number.isFinite(bonus) || bonus < 0) {
      return s.name + '的属性增伤数据异常。';
    }
    const raw = ((atk * ratio) / 100) * (1 + bonus + dotBonus);
    const hit = (reduction: number) => raw * ((actor.level + 20) / (actor.level + 20 + (enemy + 20) * Math.max(0, (enhanced ? 0.8 : 1) - reduction)));
    const value = hit(shred);

    if (!Number.isFinite(value)) {
      return s.name + '的持续伤害数据异常。';
    }
    const amp = apply && tables[s.id].vulnerability ? statusAmp(actor, '队伍易伤') : undefined;

    if (typeof amp === 'string') {
      return amp;
    }
    result.push({
      amp,
      baseline: hit(0),
      label: (enhanced ? '强化' : '') + s.name + ' · ' + (s.id === 1307 ? layers + '层' : '') + s.label,
      value,
      level: lv,
      atk
    });
  }

  return result;
}
