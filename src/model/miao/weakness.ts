import type { ProfileAvatar } from './enka';
import { breakBase } from './damageTables';
import { breakStats, type BreakSets } from './srEffects';

export type WeaknessSpec =
  | { kind: 'imaginary'; amp: number[]; initial: number[]; step: number[] }
  | { kind: 'physical'; amp: number[]; pockets: number[][] }
  | { kind: 'ice'; amp: number[]; ult: number[]; passive: number[] }
  | { kind: 'fire' | 'besotted'; amp: number[] };

export function healingBreak(actor: ProfileAvatar, soul: number) {
  if (actor.id === 1301 && soul >= 6) {
    return 0.2;
  }
  const qi = (actor.talent?.q ?? 0) - 1;

  return actor.id === 1222 && soul >= 2 && Number.isInteger(qi) && qi >= 0 && qi < 15 ? 0.4 : 0;
}

// Only the first 10% of Cavalry applies to ordinary weakness break.
export function weaknessState(actor: ProfileAvatar, spec: WeaknessSpec, sets: BreakSets, soul: number) {
  const be = actor.combat?.break_dmg;
  const base = breakBase[actor.level - 1];

  if (be === undefined || !Number.isFinite(be) || be < 0 || !base) {
    return;
  }
  const duel = spec.kind === 'physical';
  const extra =
    spec.kind === 'imaginary'
      ? (spec.amp[(actor.talent?.q ?? 0) - 1] ?? 0)
      : spec.kind === 'ice'
        ? (actor.plumTrace ? 0.2 : 0) + (soul >= 4 ? 1 : 0)
        : duel
          ? soul >= 2
            ? 0.3
            : 0
          : healingBreak(actor, soul);
  const stats = breakStats(actor, be + extra, sets);
  const ignore = Math.min(stats.ignore, 0.1);
  const critScale = duel && actor.ghostLoad ? Math.min(3, stats.total) : 0;

  return { ...stats, sets, ignore, extra, base, critScale };
}

export function weaknessRows(
  actor: ProfileAvatar,
  spec: WeaknessSpec,
  state: NonNullable<ReturnType<typeof weaknessState>>,
  soul: number,
  defense: number,
  resist: number,
  vulnerability: number,
  attack = actor.combat?.atk ?? 0,
  superDefense = defense
) {
  const ti = (actor.passiveLevel ?? 0) - 1,
    qi = (actor.talent?.q ?? 0) - 1;
  const rows: { label: string; amounts: number[] }[] = [];
  const targets = spec.kind === 'physical' ? [2, 10, 16] : [2, 10];
  const base = state.base * (1 + state.total) * defense * resist * (spec.kind === 'imaginary' ? 0.5 : spec.kind === 'ice' ? 1 : 2);

  function add(label: string, rate: number, amp = vulnerability) {
    if (!Number.isFinite(rate) || rate <= 0) {
      return;
    }
    rows.push({ label, amounts: targets.map(n => Math.round(((base * (n + 2)) / 4) * rate * (1 + amp))) });
  }
  if (spec.kind === 'imaginary') {
    if (spec.amp[qi] && spec.initial[ti] && actor.talent?.a && actor.talent.a > 0 && actor.talent.a <= 9) {
      const cap = soul >= 6 ? 15 : 10;
      const leaf = actor.studyTraces?.includes('枯叶') ? 0.02 + 0.01 * Math.min(8, Math.max(0, Math.floor((attack - 2400) / 100))) : 0;

      for (const n of [0, cap]) {
        add('第三段 · ' + n + ' 充能', spec.initial[ti] + n * spec.step[ti], vulnerability + leaf);
      }
      if (actor.studyTraces?.includes('海鸣')) {
        const hit = state.base * (1 + state.total) * 2 * 0.6 * superDefense * resist * (1 + vulnerability + leaf);

        rows.push({ label: '海鸣 · 每10削韧', amounts: targets.map(() => Math.round(hit)) });
      }
    }
  } else if (spec.kind === 'physical') {
    spec.pockets.forEach((col, i) => add(i + 1 + ' 层优势口袋', (col[ti] / 100) * (soul >= 6 ? 1.4 : 1)));
  } else if (spec.kind === 'ice') {
    add('终结技 · 残梅绽', spec.ult[qi] / 100);
    add('天赋 · 冰击破', (spec.passive[ti] / 100 + (soul >= 6 ? 2 : 0)) * 0.9);
  } else if (spec.kind === 'besotted') {
    if (
      spec.amp[ti] &&
      qi >= 0 &&
      qi < 15 &&
      Number.isInteger(qi) &&
      actor.talent?.a &&
      actor.talent.a > 0 &&
      actor.talent.a <= 9 &&
      Number.isInteger(actor.talent.a)
    ) {
      add('酒花奔涌 · 火击破', 1, vulnerability + spec.amp[ti] / 100);
    }
  } else {
    if (spec.amp[qi]) {
      add('终结技 · 火击破', 1, vulnerability + spec.amp[qi] / 100);
    }
  }

  return { ...state, targets, rows };
}
