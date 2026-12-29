import type { ProfileAvatar } from './enka';

export type AidTable = Record<string, { slot: 'e' | 'q' | 't'; values: number[] }>;

export function teamAid(a: ProfileAvatar, spec: AidTable, attack: number, cd: number, speedBonus = 0, rank = 0) {
  const read = (key: string) => {
    const { slot, values } = spec[key];
    const level = slot === 't' ? a.passiveLevel : a.talent?.[slot];

    return values[(level ?? 0) - 1] ?? NaN;
  };
  const effects: { label: string; value: string }[] = [];
  const add = (label: string, n: number, unit = '%') => effects.push({ label, value: Number.isFinite(n) ? '+' + Number((n * (unit === '%' ? 100 : 1)).toFixed(3)) + unit : '—' });
  const notes: string[] = [];
  let amp = 0,
    atk = 0,
    crit = 0,
    critDmg = 0,
    concert = 0;
  const trace = a.aidTraces;

  switch (a.id) {
    case 1009: {
      const stack = read('attack');

      add('蓄能 · 每层攻击力', stack);
      add('蓄能 · 五层全队攻击力', stack * 5);
      add('终结技 · 全队速度 2 回合', read('speed'), ' 点');
      if (trace?.ignite) {
        amp = 0.18;
        add('点燃 · 全队火属性增伤', amp);
      }
      const base = a.combat?.atkBase;

      if (base && base > 0 && Number.isFinite(base) && stack) {
        atk = stack * 5 * base;
      } else {
        notes.push('未确认基础攻击或天赋等级，自身未计蓄能。');
      }
      notes.push(rank ? '按已有五层蓄能。六段集火为上限，实际弹射目标随机。' : '按已有五层蓄能。五段集火为上限，实际弹射目标随机。');
      if (trace?.spark) {
        notes.push('火花按已触发灼烧列出一跳，持续 3 回合。');
      }
      break;
    }
    case 1101:
      add(rank === 6 ? '战技 · 单体增伤 2 回合' : '战技 · 单体增伤 1 回合', read('amp'));
      add('终结技 · 全队攻击力 2 回合', read('attack'));
      add('终结技 · 全队暴伤 2 回合', cd * read('cd') + read('flat'));
      add('普攻后 · 自身行动提前', read('advance'));
      if (trace?.army) {
        amp = 0.1;
        add('军势 · 全队增伤', amp);
      }
      if (trace?.command) {
        crit = 1;
        notes.push('号令使普攻暴击率达到 100%。');
      }
      notes.push('战技可解负面并使队友立即行动。普攻不计战技和终结技增益。');
      break;
    case 1202:
      add('赐福 · 单体攻击力 3 回合', read('attack'));
      add('赐福 · 最多增加攻击力', attack * read('cap'), ' 点');
      add('赐福 · 受益角色攻击后附加倍率', read('extra') + (rank >= 4 ? 0.2 : 0));
      add('天赋 · 停云攻击后附加倍率', read('hit'));
      add('终结技 · 单体增伤 2 回合', read('amp'));
      if (read('amp')) {
        add('终结技 · 单体回能', rank === 6 ? 60 : 50, ' 点');
      }
      notes.push('赐福实际加攻取目标基础攻击乘比例与上限中的较低值。两项附伤使用受益角色的攻击力。');
      if (trace?.ward) {
        amp = 0.4;
        notes.push('止厄 · 普攻增伤 40%。');
      }
      break;
    case 1215: {
      const speed = a.combat?.spd;
      const base = a.combat?.spdBase;
      const haste = rank >= 2 ? (base && base > 0 ? base * 0.2 : NaN) : 0;
      const turns = rank >= 4 ? '3' : '2';

      add('终结技 · 单体速度 ' + turns + ' 回合', speed && speed > 0 ? (speed + speedBonus + haste) * read('speed') : NaN, ' 点');
      add('终结技 · 单体攻击力 ' + turns + ' 回合', read('attack'));
      add('承负 · 普攻、战技与终结技增伤', read('amp') + (rank === 6 ? 0.1 : 0));
      amp = read('amp') + (rank === 6 ? 0.1 : 0) || 0;
      notes.push('按目标已有承负，触发两次符合条件的攻击回复 1 个战技点，最多回复 2 次。');
      break;
    }
    case 1313:
      add('战技 · 无召唤物增伤', read('amp'));
      add('战技 · 有召唤物总增伤', read('amp') + read('extra'));
      add(rank === 6 ? '天赋 · 三层暴击率 4 回合' : '战技 · 暴击率 3 回合', read('rate') * (rank === 6 ? 3 : 1));
      add('蒙福者 · 暴伤 3 回合', cd * read('cd') + read('flat'));
      if (read('cd')) {
        add('终结技 · 按目标能量上限回能', 0.2);
      }
      notes.push('战技使目标和召唤物立即行动，增伤持续 2 回合。两档增伤不叠加。');
      break;
    case 1309:
      concert = attack * read('attack') + read('flat');
      add('战技 · 全队增伤 3 回合', read('amp'));
      add('协奏 · 全队攻击力', concert, ' 点');
      add('天赋 · 全队暴伤', read('cd'));
      amp = read('amp') || 0;
      critDmg = read('cd') || 0;
      notes.push(
        rank === 6
          ? '普攻按协奏前计算。协奏附伤按前8次中的一次计算，固定暴击率100%、暴伤600%。'
          : '普攻按协奏前计算。协奏每次附伤按加攻后结算，固定暴击率 100%、暴伤 150%。'
      );
      break;
    case 1303:
      add('弦外音 · 全队增伤', read('amp'));
      add('弦外音 · 弱点击破效率', read('amp') ? 0.5 : NaN);
      add('天赋 · 其他队友速度', read('speed'));
      add(rank === 6 ? '结界 · 全属性穿透 3 回合' : '结界 · 全属性穿透 2 回合', read('pen'));
      if (rank && read('pen')) {
        add('结界 · 无视防御', 0.2);
      }
      if (rank >= 2) {
        add('攻击已击破目标 · 攻击力', 0.4);
      }
      notes.push('弦外音增伤列作辅助参考，不放大击破伤害，未加入自身普攻。');
      break;
    case 8005:
    case 8006:
      add('伴舞 · 全队击破特攻 3 回合', read('buff'));
      add('天赋 · 每次弱点击破回能', read('energy'), ' 点');
      if (rank) {
        add('首次战技 · 恢复战技点', 1, ' 点');
      }
      if (rank >= 2) {
        add('开场 3 回合 · 能量恢复效率', 0.25);
      }
      break;
    case 1403:
      add('神启 · 全队穿透', read('pen'));
      add('结界 · 敌方易伤', read('taken'));
      add('结界附伤 · 每次生命倍率', read('zone') * (rank >= 2 ? 1.2 : 1));
      break;
    case 1412:
      add('军功 · 单体攻击力', attack * read('attack'), ' 点');
      add('爵位 · 战技暴伤', read('cd'));
      add('爵位 · 全属性抗性穿透', read('pen') + (rank === 6 ? 0.2 : 0));
      if (trace?.arrival) {
        critDmg = Math.min(20, Math.max(0, Math.floor((attack - 2000 + 1e-8) / 100))) * 0.18;
        add('来者 · 自身暴伤', critDmg);
      }
      notes.push('军功按施加给队友计算。附加伤害按一次触发，不累加全部次数。');
      break;
  }
  if (effects.some(x => x.value === '—')) {
    notes.push('缺少对应等级或属性的项目显示为横线。');
  }

  return { effects, notes, amp, atk, crit, critDmg, concert };
}
