import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
import { breakBase } from './damageTables';

const relics: Record<number, string> = {
  103: '净庭教宗的圣骑士',
  128: '自匿星芒的隐士',
  119: '荡除蠹灾的铁骑',
  307: '盗贼公国塔利亚',
  316: '劫火莲灯铸炼宫',
  330: '亚空异容所'
};

function matchesSlot(actor: ProfileAvatar, pos: number, id: number) {
  const parts = (actor.artifacts ?? []).filter(p => p.pos === pos);

  if (parts.length !== 1) {
    return false;
  }
  const piece = parts[0];

  return piece.setId ? piece.setId === id && (!piece.setName || piece.setName === relics[id]) : piece.setName === relics[id];
}

export function shieldSet(actor: ProfileAvatar) {
  if (![1304, 1104, 1001, 8003, 8004, 1414].includes(actor.id)) {
    return;
  }
  const count = (id: number) => [1, 2, 3, 4].filter(pos => matchesSlot(actor, pos, id)).length;

  if (count(103) === 4) {
    return { name: relics[103], pieces: 4, bonus: 0.2, cd: 0 };
  }
  const n = count(128);

  if (n >= 2) {
    return { name: relics[128], pieces: n === 4 ? 4 : 2, bonus: n === 4 ? 0.22 : 0.1, cd: n === 4 ? 0.15 : 0 };
  }
}

export function leverage(def: number) {
  return Math.min(24, Math.max(0, Math.floor((def - 1600 + 1e-8) / 100))) * 0.02;
}

// Unknown slots and conflicting duplicate slots must not complete a set.
export function fireSets(actor: ProfileAvatar) {
  if (![1310, 1321, 1225, 8005, 8006, 1315, 1303, 1222, 1301, 1214, 1317].includes(actor.id)) {
    return;
  }
  const same = (slots: number[], id: number) => slots.every(pos => matchesSlot(actor, pos, id));

  if (actor.id === 1214 && (!actor.loomTrace || !Number.isFinite(actor.combat?.break_dmg) || (actor.combat?.break_dmg ?? -1) < 0)) {
    return;
  }
  const cavalry = actor.id !== 1214 && same([1, 2, 3, 4], 119);
  const planar = ([8005, 8006, 1315, 1303, 1214, 1317].includes(actor.id) ? [307, 330] : [307, 316, 330]).find(id => same([5, 6], id));

  if (cavalry || planar) {
    return { cavalry, planar, planarName: planar ? relics[planar] : undefined };
  }
}
export type BreakSets = ReturnType<typeof fireSets>;
export function breakStats(actor: ProfileAvatar, before: number, sets?: BreakSets, battleSpeed = 0) {
  const speed = actor.combat?.spd;
  const speedCheck = sets?.planar === 307 || sets?.planar === 330;
  const measured = speedCheck && speed !== undefined && Number.isFinite(speed) && speed > 0 ? speed + (sets?.planar === 307 ? battleSpeed : 0) : undefined;
  const planar = sets?.planar === 316 ? 0.4 : measured !== undefined && measured >= 145 ? (sets?.planar === 307 ? 0.2 : 0.18) : 0;
  const total = Number((before + planar).toFixed(8));
  const ignore = sets?.cavalry ? (total >= 2.5 ? 0.25 : total >= 1.5 ? 0.1 : 0) : 0;

  return { planar, total, ignore, measured };
}
// 以展示柜击破特攻为起点，只叠加战斗条件。大丽花技能系数已含结界效率。
export function superBreak(actor: ProfileAvatar, table: SkillTable, soul: number, sets?: BreakSets) {
  const effect = actor.combat?.break_dmg;
  const base = breakBase[actor.level - 1];

  if (effect === undefined || !Number.isFinite(effect) || effect < 0 || !base) {
    return;
  }
  const fox = !!table.fox,
    partner = !!table.breakBuff && !fox;
  const boost = table.breakBuff?.[(actor.talent?.[fox ? 'e' : 'q'] ?? 0) - 1];
  const rank = (table.dahlia ?? table.fox)?.[(actor.passiveLevel ?? 0) - 1];

  if (table.breakBuff && (!boost || (fox && !rank))) {
    return;
  }
  const bonus = boost ?? (soul >= 6 ? 1.5 : 0);
  const stats = breakStats(actor, effect + bonus, sets);
  const { total, ignore } = stats;
  const scaledBase = base * (1 + total);
  const scale = partner ? (actor.harmonyTraces?.solo ? 1.6 : 1) : fox ? rank : rank ? rank + (soul >= 1 ? 0.4 : 0) : undefined;
  const efficiency = fox ? (soul >= 6 ? 2 : soul >= 1 ? 1.5 : 1) : 1;
  const title = partner ? '伴舞' : fox ? '狐祈' : '共舞者';

  return {
    summary: { ...stats, title, sets, effect, bonus, scale, previousIgnore: ignore },
    ignore,
    total,
    scale,
    hit: (units: number, follow: boolean, defense: number, resist: number, amp: number) => {
      const converted = follow || partner || fox ? (scale ?? 0) * efficiency : 1;

      return scaledBase * units * converted * defense * resist * (1 + amp);
    }
  };
}
export function combustion(actor: ProfileAvatar, table: SkillTable, enhanced: boolean, attack: number, sets?: ReturnType<typeof fireSets>, extraAmp = 0) {
  const effect = actor.combat?.break_dmg ?? 0;
  const innate = table.burn?.[(actor.talent?.q ?? 0) - 1];
  const amp = innate ? innate + extraAmp : 0;
  const base = breakBase[actor.level - 1];

  if (!Number.isFinite(effect) || effect < 0 || !base || !amp) {
    return;
  }
  const core = actor.fireModules?.core ? Math.floor(Math.max(0, attack - 1800) / 10) * 0.008 : 0;
  const shift = enhanced && actor.fireModules?.shift ? 0.25 : 0;
  const { planar, total, ignore, measured } = breakStats(actor, effect + core + shift, sets, table.burnSpeed?.[(actor.talent?.q ?? 0) - 1] ?? 0);
  const tiers = enhanced
    ? [
        [1.5, 1],
        [3, 1.5]
      ]
    : [
        [2, 0.35],
        [3.6, 0.5]
      ];
  const active = !!actor.fireModules?.armor;
  const scale = active ? (tiers.filter(([min]) => total >= min).at(-1)?.[1] ?? 0) : 0;
  const next = active ? tiers.find(([min]) => total < min)?.[0] : undefined;

  return {
    summary: { effect, total, core, shift, scale, amp, active, next, sets, planar, measured, ignore },
    ignore,
    total,
    scale,
    amp,
    direct: (cost: number) => Math.min(3.6, total) * (cost === 3 ? 20 : 10),
    // Break base is level-dependent. The target is already broken.
    superHit: (cost: number, defense: number, resist: number, six = false) => base * (1 + total) * (1 + amp) * cost * (six ? 2 : 1.5) * scale * defense * resist
  };
}
export function sparkleBuff(actor: ProfileAvatar, table: SkillTable, enhanced: boolean, extraCd = 0, rank = 0) {
  const spec = table.sparkle;

  if (!spec) {
    return;
  }
  const e = (actor.talent?.e ?? 0) - 1,
    q = (actor.talent?.q ?? 0) - 1,
    t = (actor.passiveLevel ?? 0) - 1;
  const cd = actor.combat?.crit_dmg;
  const stacks = enhanced ? 4 : 3;

  return {
    stacks,
    turns: enhanced ? 2 : 1,
    points: spec.extra[q] ? (enhanced ? 6 : 4) + (rank >= 4 ? 1 : 0) : undefined,
    label: enhanced ? '目标易伤' : '全队增伤',
    crit: spec.cd[e] && cd !== undefined ? (cd + extraCd) * (spec.cd[e] + (rank === 6 ? 0.3 : 0)) + spec.flat[e] : undefined,
    normal: spec.layer[t] ? spec.layer[t] * stacks : undefined,
    ult: spec.layer[t] && spec.extra[q] ? (spec.layer[t] + spec.extra[q]) * stacks : undefined
  };
}
