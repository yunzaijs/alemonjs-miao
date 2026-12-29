import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';

type Skill = SkillTable['skills'][number];
export const harmonyIds = new Set([1202, 1412, 1215, 1101, 1313, 1309, 1403, 1009, 1306, 1207]);

export function harmonyState(a: ProfileAvatar, table: SkillTable, rank: number, enhanced: boolean) {
  const id = a.id,
    two = rank >= 2,
    four = rank >= 4,
    six = rank === 6;
  const lines: { label: string; value: string }[] = [],
    notes: string[] = [];
  const line = (label: string, value: string) => lines.push({ label, value });
  let pen = 0,
    bonus = 0,
    ignore = 0;

  switch (id) {
    case 1202:
      line('赐福目标施放终结技', '速度 +20% · 1回合');
      if (two) {
        line('赐福目标击杀', '每回合一次 · 回能5点');
      }
      if (four) {
        line('赐福附伤', '倍率 +20%');
      }
      if (six) {
        line('终结技回能', '额外10点');
      }
      break;
    case 1412:
      line('军功 · 无视防御', '16% · 爵位战技36%');
      line('战技目标', '能量 +2');
      if (two) {
        line('军功目标增伤', '+40%');
        bonus = 1.6;
        line('自身增伤', '+160%');
      }
      if (four) {
        line('终结技倍率', '+240%');
      }
      if (six) {
        pen = 0.2;
        line('自身与军功目标', '全属性穿透 +20%');
        line('军功附伤倍率', '+300%');
      }
      break;
    case 1215:
      line('终结技目标击杀', '寒鸦行动提前15%');
      if (two) {
        line('战技后1回合', '自身速度 +20%');
      }
      if (four) {
        line('终结技持续', '延长1回合');
      }
      if (six) {
        line('承负增伤', '额外 +10%');
      }
      break;
    case 1101:
      line('战技 · 50%概率', '恢复1战技点');
      if (two) {
        line('目标行动后1回合', '速度 +30%');
      }
      if (four) {
        line('风弱点 · 队友普攻后', '追击普攻倍率的80%');
        notes.push('追击每回合至多一次，号令必暴只计普攻。');
      }
      if (six) {
        line('战技增伤', '延长1回合');
      }
      break;
    case 1313:
      line('战技 · 无视防御', '角色16% · 召唤物40%');
      if (two) {
        line('蒙福者增伤', '+30%');
        line('首次终结技', '恢复2战技点');
      }
      if (four) {
        line('回合开始', '能量 +8');
      }
      if (six) {
        line('天赋 · 最多3层', '溢出暴击转双倍暴伤');
        notes.push('按天赋叠满列出增益。每溢出1%暴击率转为2%暴伤，未给定队友面板，不预加转换值。');
      }
      break;
    case 1309:
      line('协奏期间', '全属性穿透 +24%');
      if (two) {
        line('全队速度 +16%', '天赋额外回能1点');
      }
      if (four) {
        line('终结技解除控制', '效果抵抗 +50%');
      }
      if (six) {
        line('协奏前8次附伤', '固定暴伤600%');
      }
      break;
    case 1403:
      line('结界 · 单目标', '本次攻击真伤 +24%');
      if (two) {
        line('结界附伤', '倍率 ×1.2 · 额外1次');
      }
      if (four) {
        ignore = 0.18;
        line('神启 · 全队', '无视防御18%');
      }
      if (six) {
        line('终结技后追加攻击', '追击增伤 +729%');
      }
      notes.push('按攻击单个敌人计算，真伤随该次攻击列出。结界附伤独立结算，不再触发真伤。');
      break;
    case 1009:
      line('战技', '额外弹射1次');
      if (two) {
        line('终结技后下回合', '保留蓄能层数');
      }
      if (four) {
        line('蓄能至少2层', '能量恢复效率 +15%');
      }
      if (six) {
        line('每回合蓄能消耗', '少减1层');
      }
      break;
    case 1306:
      line('谜诡 · 攻击力', '+40%');
      line(enhanced ? '入场或施放战技' : '谜诡', enhanced ? '速度 +15% · 2回合' : '延长1回合');
      if (two) {
        line(enhanced ? '满层减防' : '满层无视防御', enhanced ? '32%' : '24%');
      }
      if (four) {
        line('战技点上限与回复', '各 +1');
      }
      if (six) {
        line('谜诡队友共享战技', '额外转化30%暴伤');
      }
      break;
    case 1207:
      line('入场2回合', '全队速度 +10%');
      if (two) {
        line('队友能量回满', '驭空回能5点');
      }
      if (four) {
        bonus = 0.3;
        line('持有鸣弦号令', '自身增伤 +30%');
      }
      if (six) {
        line('施放终结技前', '鸣弦号令 +1层');
      }
      break;
  }
  function apply(skills: Skill[]) {
    const basic = skills.find(s => s.slot === 'a');

    if (id === 1101 && four && basic) {
      skills.push({ ...basic, title: '风弱点 · 单次追击', follow: true, soulOnly: true, rates: basic.rates.map(n => n * 0.8) });
    }
    if (id === 1009) {
      for (const [i, s] of skills.entries()) {
        if (s.title.includes('五段集火')) {
          skills[i] = { ...s, title: '战技 · 六段集火', rates: s.rates.map(n => (n * 6) / 5) };
        }
      }
    }
    const zone = table.aid?.zone;

    if (id === 1403 && zone && a.talent?.q && zone.values[a.talent.q - 1]) {
      skills.push({
        slot: 't',
        title: two ? '结界附伤 · 两次合计' : '结界附伤 · 单次',
        bonus: 'quantum_dmg',
        additional: true,
        soulOnly: true,
        rates: [zone.values[a.talent.q - 1] * (two ? 240 : 100)]
      });
    }
  }
  function skill(s: Skill) {
    const add = id === 1412 ? (four && s.slot === 'q' ? 240 : six && s.additional ? 300 : 0) : 0;
    const pierce = s.concerto ? 0.24 : 0;
    const amp = id === 1403 && six && s.slot === 't' && !s.additional ? 7.29 : 0;
    const truth = id === 1403 && !!a.talent?.q && !s.additional && !s.side && !s.title.includes('相邻') ? 0.24 : 0;

    return { add, amp, critical: 0, pierce, ignore: 0, atk: 0, ratio: 1, life: 1, hits: undefined, truth, scale: 1, enemy: 0 };
  }

  return { title: '同谐 · 星魂 ' + rank, extra: '已解锁效果', lines, notes, attack: 0, bonus, crit: 0, cd: 0, pen, ignore, vulnerability: 0, skill, apply };
}
