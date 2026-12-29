import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';

export const destructionIds = new Set([1221, 1107, 1205, 1310, 1312, 1109, 1212, 1008]);
type Skill = SkillTable['skills'][number];

export function destructionSouls(a: ProfileAvatar, rank: number, pro: boolean) {
  const id = a.id,
    two = rank >= 2,
    four = rank >= 4,
    six = rank === 6;
  const lines: { label: string; value: string }[] = [];
  const notes: string[] = [];
  const line = (label: string, value: string) => lines.push({ label, value });
  let attack = 0,
    bonus = 0,
    ignore = 0;

  switch (id) {
    case 1221:
      line('勘破 · 斩与灭', '增伤20% · 灭追加9段');
      if (two) {
        line('反击', '无视防御20%');
      }
      if (four) {
        line('勘破后1回合', '效果抵抗 +50%');
      }
      if (six) {
        line('勘破 · 格挡期间敌方主动出招', '暴击 +15% · 穿透20%');
      }
      break;
    case 1107:
      line('战技后', '保留反击标记');
      if (two) {
        const base = a.combat!.atkBase;

        if (!(base > 0 && Number.isFinite(base))) {
          return '克拉拉二魂需要基础攻击力，请刷新面板。';
        }
        attack = base * 0.3;
        line('终结技后2回合', '攻击 +' + Math.round(attack));
      }
      if (four) {
        line('受击后至下回合', '减伤30%');
      }
      if (six) {
        line('队友受击 · 50%反击', '强化反击可用3次');
      }
      notes.push('普通与强化反击为两种情况，相邻目标按强化主目标的一半计算。');
      break;
    case 1205:
      line(pro ? '强化普攻与终结技' : '终结技主目标', '追加累计损血的150%');
      if (two) {
        line('地狱变期间', '暴击率 +15%');
      }
      if (four) {
        line('降至半血 · 已叠2层', '生命上限 +40%');
      }
      if (six) {
        line('追击 · 充能上限4层', '追加生命上限50%');
      }
      if (pro) {
        notes.push('无间剑树按满累计估算，普通普攻不计地狱变。');
      }
      break;
    case 1310:
      line('强化战技 · 不耗战技点', '无视防御15%');
      if (two) {
        line('完全燃烧 · 击杀或击破', pro ? '每回合可追加1回合' : '额外回合 · 冷却1回合');
      }
      if (four) {
        line('完全燃烧', '效果抵抗 +50%');
      }
      if (six) {
        line('强化普攻与战技', '火穿20% · 效率再加50%');
      }
      break;
    case 1312:
      line('终结技 · 每名敌人多1段', '最多额外5段');
      if (two) {
        ignore = 0.16;
        line('每段前24%基础概率', '按减防16%生效');
      }
      if (four) {
        line('终结技每段', '倍率 +6%');
      }
      if (six) {
        bonus = 0.3;
        line('终结技至回合结束', '增伤30% · 下次战技回1点');
      }
      notes.push('满蓄力10段，按1名或5名敌人估算总伤。多目标时段数随机分配。');
      break;
    case 1109:
      line('强化战技', '伤害 +20%');
      if (two) {
        line('战技灼烧', '延长1回合');
      }
      if (four) {
        line('天赋触发后 · 相邻目标', '100%基础概率灼烧');
      }
      if (six) {
        bonus = 0.2;
        line('目标已灼烧', '伤害 +20%');
      }
      break;
    case 1212:
      line('终结技与强化战技', pro ? '暴伤 +36%' : '暴伤 +24%');
      line(pro ? '主目标附伤' : '仅命中单个敌人时附伤', pro ? '生命上限80%' : '攻击力100%');
      if (two) {
        line('终结技后下次强化战技', '增伤80%');
      }
      if (four) {
        line('转魄', pro ? '每层月色暴伤 +20%' : '加攻上限 +30%');
      }
      if (six) {
        line('转魄 · 朔望上限 +1', pro ? '冰穿30% · 多得2层' : '暴伤50% · 多得1层');
      }
      notes.push('一魂附伤按单次独立计算，区分转魄前后。');
      break;
    case 1008:
      line('生命 ≤50%', '战技增伤10%');
      if (two) {
        line('战技与终结技', '解除1个负面效果');
      }
      if (four) {
        line('入场前2回合 · 仅一次', '免死并回复25%生命');
      }
      if (six) {
        line('终结技 · 生命 ≤50%', '增伤20% · 邻位同倍率');
      }
      break;
  }
  function skill(s: Skill) {
    const ult = s.slot === 'q',
      e = s.slot === 'e';
    let amp = 0,
      critical = 0,
      pierce = 0,
      def = 0,
      add = 0;

    if (id === 1221) {
      if (ult) {
        amp = 0.2;
        if (six) {
          pierce = 0.2;
        }
      }
      if (two && (ult || s.slot === 't')) {
        def = 0.2;
      }
    }
    if (id === 1310) {
      if (s.toughness) {
        def = 0.15;
      }
      if (six && (s.toughness || s.combustionBasic)) {
        pierce = 0.2;
      }
    }
    if (id === 1312 && four && ult) {
      add = 6;
    }
    if (id === 1109 && s.soulOnly) {
      amp = 0.2;
    }
    if (id === 1212) {
      if (ult || s.trans || s.additional) {
        critical = pro ? 0.36 : 0.24;
      }
      if (two && e && s.trans) {
        amp = 0.8;
      }
      if (six && s.trans) {
        if (pro) {
          pierce = 0.3;
        } else {
          critical += 0.5;
        }
      }
    }
    if (id === 1008) {
      amp = e ? 0.1 : six && ult ? 0.2 : 0;
    }

    return { add, amp, critical, pierce, ignore: def, atk: 0, ratio: 1, life: 1, hits: undefined, truth: 0, scale: 1, enemy: 0 };
  }

  return { title: '毁灭 · 星魂 ' + rank, extra: '按下列条件估算', lines, notes, skill, attack, bonus, crit: 0, cd: 0, pen: 0, ignore, vulnerability: 0 };
}

export function appendDestructionSkills(skills: Skill[], table: SkillTable, a: ProfileAvatar) {
  const counter = skills.find(s => s.slot === 't');
  const boost = table.claraBoost?.[(a.talent?.q ?? 0) - 1];

  if (a.id === 1107 && counter && boost && a.passiveLevel) {
    for (const factor of [1, 0.5]) {
      skills.push({
        ...counter,
        title: '强化反击 · ' + (factor === 1 ? '主目标' : '相邻'),
        soulOnly: true,
        counterLevel: true,
        rates: counter.rates.map(n => (n + boost) * factor)
      });
    }
  }
  if (a.id === 1109 && table.hookSkill) {
    skills.push({ slot: 'e', title: '强化战技 · 主目标', bonus: 'fire_dmg', rates: table.hookSkill, soulOnly: true });
  }
  if (a.id === 1212 && (a.talent?.q || a.passiveLevel)) {
    for (const trans of [false, true]) {
      if (!trans && !a.talent?.q) {
        continue;
      }
      skills.push({
        slot: 't',
        title: '一魂附伤 · ' + (trans ? '转魄' : '常态'),
        bonus: 'ice_dmg',
        additional: true,
        trans,
        soulOnly: true,
        rates: [table.hpOnly ? 80 : 100]
      });
    }
  }
}
