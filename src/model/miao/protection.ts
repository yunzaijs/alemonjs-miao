import type { ProfileAvatar } from './enka';

export type MatrixTable = { hp: number[]; crit: number[]; reduction: number[]; recovery: number[] };
type AttackShield = { ratio: number[]; flat: number[] };
export type DragonTable = { e: AttackShield; q: AttackShield; t: AttackShield; ally: number[] };
type Line = { label: string; value: string };
const points = (n: number) => Math.round(n).toLocaleString('en-US');
const percent = (n: number) => Number((100 * n).toFixed(3)) + '%';

export function matrixState(a: ProfileAvatar, table: MatrixTable, soul: number) {
  const e = (a.talent?.e ?? 0) - 1,
    t = (a.passiveLevel ?? 0) - 1;
  const base = a.combat!.hp;
  const boost = base * (table.hp[e] ?? 0);
  const hp = base + boost;
  const crit = table.crit[e] ?? 0;
  const cd = crit && soul >= 1 ? 0.3 : 0;
  const lines: Line[] = [];
  const notes: string[] = [];

  if (crit) {
    lines.push({ label: '鉴知 · 全队生命上限', value: '+' + points(boost) }, { label: '鉴知 · 全队暴击率', value: '+' + percent(crit) });
    if (cd) {
      lines.push({ label: '一魂 · 全队暴伤', value: '+30%' });
    }
    if (soul >= 2) {
      notes.push('二魂 · 每场战斗一次，抵御当次行动的致命伤并回复目标生命上限的 70%。');
    }
    if (soul >= 4) {
      notes.push('四魂 · 阵中其他队友受击后，符玄回复 5 点能量。');
    }
    notes.push('穷观阵持续 3 回合，按施放前生命换算一次。为队友分摊 65% 伤害，分摊不等于减伤。');
  } else {
    notes.push('缺少战技等级，未计穷观阵及鉴知。');
  }
  if (table.reduction[t]) {
    lines.push({ label: '避厄 · 全队减伤', value: percent(table.reduction[t]) }, { label: '天赋 · 回复已损失生命', value: percent(table.recovery[t]) });
  }
  const bonus = a.combat?.heal_rate ?? 0;

  if (Number.isFinite(bonus) && bonus >= 0) {
    if (table.recovery[t]) {
      lines.push({ label: '剩余生命 50% · 自身回复', value: '+' + points(Math.min(hp / 2, (hp / 2) * table.recovery[t] * (1 + bonus))) });
    }
    if (a.guardTrace && a.talent?.q && a.talent.q > 0 && a.talent.q <= 15) {
      lines.push({ label: '遁甲星舆 · 每名其他队友', value: '+' + points((hp * 0.05 + 133) * (1 + bonus)) });
    }
  } else {
    notes.push('治疗加成异常，未估算回复量。');
  }
  if (crit && soul >= 6 && a.talent?.q) {
    notes.push('六魂按零累计和满累计分列。最高计入生命上限 120% 的累计损失，取其两倍追加到终结技基础伤害。');
  }

  return { title: '穷观阵与回复', extra: '按当前技能等级', lines, notes, hp, crit, cd };
}

export function dragonState(a: ProfileAvatar, table: DragonTable, soul: number, atk: number, bonus: number, comrade: number) {
  const e = (a.talent?.e ?? 0) - 1,
    q = (a.talent?.q ?? 0) - 1,
    t = (a.passiveLevel ?? 0) - 1;
  const lines: Line[] = [];
  const notes = ['护盾按每人每次计算，持续 3 回合。叠加上限按当前战技护盾的三倍计算。'];
  const add = (label: string, value: number) => {
    if (Number.isFinite(value)) {
      lines.push({ label, value: points(value) });
    }
  };
  const cast = (spec: AttackShield, index: number) => (atk * spec.ratio[index] + spec.flat[index]) * (1 + bonus);
  const skill = cast(table.e, e);
  const spirit = cast(table.t, t);
  const double = soul >= 2 && !!table.ally[q];

  add('战技 · 全队每人', skill);
  add('终结技 · 全队每人', cast(table.q, q));
  add('龙灵 · 每次行动', spirit);
  if (double) {
    add('二魂 · 强化龙灵每人', spirit * 2);
  }
  if (a.guardTrace && table.t.ratio[t]) {
    add('峥嵘 · 最低护盾目标额外获得', (atk * 0.05 + 100) * (1 + bonus));
  }
  add('每人叠加上限', skill * 3);
  if (!table.e.ratio[e]) {
    notes.push('缺少战技等级，未估算叠盾上限。');
  }
  const ally = table.ally[q];
  const attacks: Line[] = [];

  if (ally) {
    const hit = (label: string, ratio: number) => attacks.push({ label: label + ' · ' + percent(ratio), value: points(comrade * ratio) });

    hit('龙灵附伤', ally * (double ? 2 : 1));
    if (a.guardTrace) {
      hit('峥嵘 · 最高生命敌人', 0.4);
    }
    if (soul >= 6) {
      hit('六魂 · 终结技附伤', 3.3);
    }
    notes.push('强化龙灵持续 ' + (double ? 4 : 2) + ' 次行动。同袍附伤列出攻击乘倍率的基础值，不套用丹恒的双暴及属性增伤。');
    if (soul >= 4) {
      notes.push('四魂 · 同袍受到的伤害降低 20%。');
    }
    if (soul) {
      notes.push(
        '一魂 · 终结技回复 1 战技点，同袍全属性穿透 +18%，持续 3 回合。' + (soul >= 6 ? '六魂 · 敌方易伤 20% 已计入自身伤害。同袍另有 12% 无视防御。' : '')
      );
    }
  }

  return { title: '全队护盾', extra: '护盾量加成 ' + percent(bonus), lines, notes, attacks, comrade };
}

export type IceTable = { tick: number[]; revive?: number[] };

export function iceState(a: ProfileAvatar, table: IceTable, soul: number, def: number, shieldBonus: number) {
  const march = a.id === 1001;
  const trace = (name: string) => a.iceTraces?.includes(name);
  const lines: Line[] = [];
  const notes: string[] = [];
  const tick = table.tick[(a.talent?.[march ? 'q' : 'e'] ?? 0) - 1];

  if (march) {
    if (a.talent?.e) {
      lines.push({ label: '单体护盾 · 生命≥30%易受击', value: (trace('加护') ? '4' : '3') + '回合' + (trace('纯洁') ? ' · 净化1项' : '') });
      if (soul >= 6) {
        lines.push({ label: '六魂 · 受盾者回合开始回复', value: '生命上限4% + 106' });
        notes.push('六魂基础回复示例 · 队友生命4000 / 6000 / 8000 时，分别回复266 / 346 / 426。');
      }
    }
    if (soul >= 2 && def > 0) {
      lines.push({ label: '二魂 · 入场护盾 · 3回合', value: points((def * 0.24 + 320) * (1 + shieldBonus)) });
    }
    if (soul >= 2) {
      notes.push('入场护盾给予当前生命百分比最低的队友。');
    }
    if (a.passiveLevel) {
      lines.push({ label: '受盾目标遇袭 · 每回合反击', value: soul >= 4 ? '3次 · 追加30%防御' : '2次' });
    }
    if (soul >= 1 && tick) {
      lines.push({ label: '一魂 · 每冻结1名敌人', value: '能量 +6' });
    }
  } else {
    if (a.talent?.q) {
      lines.push({ label: '全队护盾 · 每人', value: '3回合' });
    }
    if (trace('战意')) {
      lines.push({ label: '战意 · 回合开始刷新', value: '攻击 +' + points(def * 0.35) });
    }
    if (trace('刚正')) {
      notes.push('刚正提高杰帕德受到攻击的概率。');
    }
    const revive = table.revive?.[(a.passiveLevel ?? 0) - 1];

    if (revive && a.combat!.hp > 0) {
      const ratio = Math.min(1, revive + (soul >= 6 ? 0.5 : 0));

      lines.push({ label: '天赋 · 每场复活一次', value: points(a.combat!.hp * ratio) + ' · ' + percent(ratio) });
      if (trace('统领') || soul >= 6) {
        notes.push('复活后' + [trace('统领') ? '回满能量' : '', soul >= 6 ? '立即行动' : ''].filter(Boolean).join('，') + '。');
      }
    }
    if (soul >= 2 && tick) {
      lines.push({ label: '二魂 · 冻结解除后1回合', value: '速度 −20%' });
    }
    if (soul >= 4) {
      lines.push({ label: '四魂 · 全队效果抵抗', value: '+20%' });
    }
  }
  if (tick) {
    const chance = march ? (trace('冰咒') ? 65 : 50) : soul >= 1 ? 100 : 65;

    lines.push(
      { label: (march ? '终结技' : '战技') + ' · 冻结基础概率', value: chance + '% · 1回合' },
      { label: '冻结目标回合开始 · 附加伤害', value: '攻击力 ' + percent(tick) }
    );
    notes.push('冻结还受命中与敌方抵抗影响，附加伤害未并入直伤。');
  }

  return { title: march ? '守护与反击' : '坚守与复生', extra: soul ? '星魂 ' + soul : '基础效果', lines, notes };
}
