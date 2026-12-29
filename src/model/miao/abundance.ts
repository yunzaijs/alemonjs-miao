import type { ProfileAvatar } from './enka';
export const abundanceIds = new Set([1105, 1110, 1211, 1203, 1217]);
export function abundanceState(a: ProfileAvatar, rank: number, enhanced: boolean) {
  if (!rank || !abundanceIds.has(a.id) || !a.combat) {
    return;
  }
  const c = a.combat,
    two = rank >= 2,
    four = rank >= 4,
    six = rank === 6;
  const lines: { label: string; value: string }[] = [];
  const notes: string[] = [];
  const line = (label: string, value: string) => lines.push({ label, value });
  let bonus = 0,
    attack = 0,
    lowBonus = 0,
    lowLabel: string | undefined,
    penetration = 0;

  switch (a.id) {
    case 1105:
      line('受击后生命 ≤30%', '单场自救1次');
      if (two) {
        line('终结技 · 生命 ≤30%', '额外持续治疗1回合');
      }
      if (four) {
        line('受击后', '额外回能5点');
      }
      if (six) {
        line('普攻附伤', '生命上限的40%');
      }
      break;
    case 1110:
      lowLabel = '生命 ≤50%';
      lowBonus = 0.2;
      line('生命 ≤50%', '治疗量 +20%');
      if (two) {
        line('求生反应', '抵抗1次负面效果');
      }
      if (four) {
        line('目标攻击力 · 1回合', Number.isFinite(c.hp) && c.hp > 0 ? '+' + Math.round(c.hp * 0.03) : '—');
      }
      if (six) {
        line('六魂 · 生命上限', '额外生命 +6% · 效抗 +30%');
      }
      break;
    case 1211:
      line('生息结束时满血', '目标能量 +8');
      if (two) {
        bonus = 0.15;
        line('终结技后2回合', '治疗量 +15%');
        notes.push('按终结技已施放后的增益期估算。终结技一行指增益期内再次施放的数值。');
      }
      if (four) {
        line('战技治疗后2回合', '每次增伤10% · 至多3层');
      }
      if (six) {
        line('单场复苏', '最多2次');
      }
      break;
    case 1203: {
      const known = Number.isFinite(c.atkBase) && c.atkBase > 0;

      if (known) {
        attack = c.atkBase * 0.2;
      } else {
        notes.push('缺少基础攻击，未计结界加攻。');
      }
      line('结界全队攻击力', known ? '+20%' : '基础攻击缺失');
      if (two) {
        lowLabel = '战技目标 <50%';
        lowBonus = 0.3;
        line('战技 · 生命 <50%', '治疗量 +30%');
        const atk = c.atk + attack;

        line('战技 · 生命 ≥50%', Number.isFinite(atk) && atk > 0 ? '护盾 ' + Math.round(atk * 0.18 + 240) + ' · 2回合' : '—');
        notes.push('护盾按攻击力18%加240计算，独立于治疗量。结界回复不享受二魂低血增益。');
      }
      if (four) {
        line('结界虚弱', '敌方伤害 −12%');
      }
      if (six) {
        penetration = 0.2;
        line('终结技后2回合', '全属性减抗20%');
      }
      break;
    }
    case 1217:
      line('禳命期间', '全队速度 +12%');
      line('禳命持续时间', enhanced ? '4回合' : '3回合');
      if (enhanced) {
        bonus = 0.2;
        line('强化 · 禳命', '治疗量 +20%');
      }
      if (two) {
        line('单场免死2次', '回复目标生命上限50%');
      }
      if (four) {
        lowLabel = '四魂增益上限';
        lowBonus = 0.8;
        line('残血治疗量', '至多 +80%');
        notes.push('右列为战技与天赋的四魂治疗上限。未指定目标当前生命，不推算中间档位。');
      }
      if (six) {
        line('治疗后2回合', '目标增伤 +50%');
      }
      break;
  }

  return { title: '丰饶 · 星魂 ' + rank, extra: '单次触发', lines, notes, bonus, attack, lowBonus, lowLabel, penetration };
}
