import { damage, hasEnhancedTable, type DamageReport } from './damage.js';
import type { ProfileAvatar } from './enka.js';

// meta-gs/artifact/extra.js and meta-sr/artifact/meta.js, maximum roll.
// Percent ATK / HP scales from base stats. Panel crit values are fractions.
function rolls(a: ProfileAvatar, d: DamageReport, skill: DamageReport['rows'][number]) {
  const sr = d.game === 'sr',
    unit = 3.885;
  const attrs: { key: string; label: string; step: number; delta: number; flat: boolean }[] = [];

  function add(key: string, label: string, step: number, base = 1, flat = false) {
    if (typeof a.combat?.[key] !== 'number' || !Number.isFinite(a.combat[key]) || !(base > 0) || !Number.isFinite(base)) {
      return;
    }
    attrs.push({ key, label, step, delta: flat ? step : (base * step) / 100, flat });
  }
  if (d.butterfly || (d.game === 'gs' && a.weapon?.name === '护摩之杖')) {
    add('hp', '生命', unit * 1.5, a.combat?.hpBase ?? 0);
  }
  if (sr && skill.hpRatio && !(d.accumulated && skill.memoPet)) {
    add('hp', '生命', 4.32, a.combat?.hpBase ?? 0);
  }
  if (
    sr &&
    (d.defOnly || (a.id === 1104 && a.iceTraces?.includes('战意')) || skill.defRatio || skill.defExtra || (d.coneMode && a.weapon?.name === '织造命运之线'))
  ) {
    add('def', '防御', 5.4, a.combat?.defBase ?? 0);
  }
  if (skill.atkRatio) {
    add('atk', '攻击', sr ? 4.32 : unit * 1.5, a.combat?.atkBase ?? 0);
  }
  add(sr ? 'crit_rate' : 'cpct', '暴击', sr ? 3.24 : unit);
  add(sr ? 'crit_dmg' : 'cdmg', '暴伤', sr ? 6.48 : unit * 2);
  const breakScales = !!d.loom || (!!d.weakness && (!!a.ghostLoad || (a.id === 1222 && !!a.healingTrace) || (d.coneMode && a.weapon?.name === '唯有香如故')));

  if (skill.superBreak !== undefined || breakScales) {
    add('break_dmg', '击破', 6.48);
  }
  if (d.reaction) {
    add('mastery', '精通', unit * 6, 1, true);
  }
  if ((skill.superBreak !== undefined && (d.burn ?? d.dance)?.measured !== undefined) || (breakScales && (d.loom ?? d.weakness)?.measured !== undefined)) {
    add('spd', '速度', 2.6, 1, true);
  }
  if (
    sr &&
    d.stance.startsWith('星魂') &&
    ((a.id === 1409 && a.stormTrace && a.cons >= 4) || (a.id === 1402 && a.cons === 6 && skill.memoLabel === '强化普攻'))
  ) {
    add('spd', '速度', 2.6, 1, true);
  }
  if (sr && a.weapon?.name === '于夜色中' && /再现|光锥/.test(d.stance)) {
    add('spd', '速度', 2.6, 1, true);
  }

  return attrs;
}

export function inspectDamage(actor: ProfileAvatar, report: DamageReport, index: number, team: ProfileAvatar[] = []) {
  const skill = report.rows[index - 1];

  if (!skill) {
    return actor.name + '当前状态可计算 ' + report.rows.length + ' 项伤害，请输入 1 至 ' + report.rows.length + '。';
  }
  const attrs = rolls(actor, report, skill);
  const matrix = attrs.map(from => attrs.map(to => {
      if (from === to) {
        return null;
      }
      const combat = { ...actor.combat };

      combat[from.key] -= from.delta;
      combat[to.key] += to.delta;
      // The panel already includes Homa's permanent ATK. Only change the HP-dependent difference.
      // The separate low-HP bonus is recomputed by damage().
      if ((from.key === 'hp' || to.key === 'hp') && actor.weapon?.name === '护摩之杖') {
        const ratio = [0.008, 0.01, 0.012, 0.014, 0.016][actor.weapon.affix - 1];

        if (!ratio) {
          return null;
        }
        combat.atk += (to.key === 'hp' ? to.delta : -from.delta) * ratio;
      }
      if (combat[from.key] < 0) {
        return null;
      }
      const changed = damage(
        report.game,
        { ...actor, combat },
        report.stance,
        report.team,
        team,
        report.level,
        report.cipher,
        report.comrade,
        report.accumulated,
        report.master
      );

      if (typeof changed === 'string') {
        return null;
      }
      const row = changed.rows[index - 1];

      if (!row || row.slot !== skill.slot || row.title !== skill.title) {
        return null;
      }

      return { expected: row.expected, delta: row.expected - skill.expected };
    })
  );
  const candidates = matrix.flatMap((row, i) => row.flatMap((cell, j) => {
      if (!cell || cell.delta <= 0) {
        return [];
      }

      return [{ ...cell, from: attrs[i].label, to: attrs[j].label }];
    })
  );
  const best = candidates.sort((x, y) => y.delta - x.delta)[0];
  const summary = best
    ? best.from + '换' + best.to + ' · 期望 ' + best.expected.toLocaleString('en-US') + '（+' + best.delta.toLocaleString('en-US') + '）'
    : '当前可计算的替换中没有正收益';

  return { attrs, matrix, summary, best, index, skill };
}
export type DamageInspection = Exclude<ReturnType<typeof inspectDamage>, string>;

// Only compare the same hit on the same panel. A missing trace can remove an entire row.
export function compareVersion(actor: ProfileAvatar, report: DamageReport, team: ProfileAvatar[] = []) {
  if (report.game !== 'sr' || !hasEnhancedTable(actor.id)) {
    return;
  }
  const enhanced = report.stance.startsWith('强化');
  const mode = report.stance.replace(/^(强化|基础版)/, '');
  const other = damage(
    'sr',
    actor,
    (enhanced ? '基础版' : '强化') + mode,
    report.team,
    team,
    report.level,
    report.cipher,
    report.comrade,
    report.accumulated,
    report.master
  );

  if (typeof other === 'string') {
    return;
  }
  const rows = report.rows.map(x => {
    const at = other.rows.findIndex(y => x.slot === y.slot && x.dot === y.dot && (x.triggerSlot ? x.triggerSlot === y.triggerSlot : x.title === y.title));
    const current = x.expected,
      alt = at < 0 ? undefined : other.rows[at].expected;

    return { title: x.triggerSlot ? x.title.split(' · ')[0] : x.title, index: at + 1, base: enhanced ? alt : current, enhanced: enhanced ? current : alt };
  });

  for (const h of report.heals) {
    const alt = other.heals.find(y => y.title === h.title)?.value;

    rows.push({ title: h.title + '回复', index: 0, base: enhanced ? alt : h.value, enhanced: enhanced ? h.value : alt });
  }

  return { enhanced, rows, otherSupport: other.support };
}
export type VersionComparison = ReturnType<typeof compareVersion>;
