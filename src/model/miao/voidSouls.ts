import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';

export const voidIds = new Set([1005, 1111, 1210, 1108, 1218, 1004, 1406, 1006, 1307]);
type Skill = SkillTable['skills'][number];

export function voidState(a: ProfileAvatar, rank: number, pro: boolean, mode: string) {
  const id = a.id,
    two = rank >= 2,
    four = rank >= 4,
    six = rank === 6;
  const lines: { label: string; value: string }[] = [],
    notes: string[] = [];
  const line = (label: string, value: string) => lines.push({ label, value });
  let attack = 0,
    bonus = 0,
    vulnerability = 0,
    pen = 0,
    dotBonus = 0,
    dotTaken = 0,
    rate = 0;
  const base = a.combat!.atkBase;

  switch (id) {
    case 1005:
      dotTaken = 0.3;
      dotBonus = two ? (pro ? 0.33 : 0.25) : 0;
      rate = six ? 156 : 0;
      line(pro ? '攻击后' : '追击后', '持续伤害易伤 +30%');
      if (two) {
        line('全队持续伤害', pro ? '+33%' : '+25%');
      }
      if (four) {
        line('自身触电结算', '能量 +2');
      }
      if (six) {
        line('触电倍率', '+156% · 延长1回合');
      }
      notes.push('按一魂已命中。队友只叠加卡芙卡提供的星魂增益。');
      break;
    case 1111:
      bonus = 0.15;
      line('目标已裂伤', '伤害 +15%');
      if (two) {
        line('战技命中物理弱点', '斗志 +1');
      }
      if (four) {
        attack = base * 0.2;
        line('累计获得4层斗志', '攻击力 +20%');
      }
      if (six) {
        line('碎天拳额外引爆', '每段直冲拳 ×8%');
      }
      break;
    case 1210:
      line('战技命中', '效果抵抗 −10%');
      if (two) {
        rate = 40;
        line('目标已灼烧', '灼烧倍率 +40%');
      }
      if (four) {
        line('灼烧结算', '能量 +2');
      }
      if (six) {
        line('吞火上限', '4层');
      }
      break;
    case 1108:
      line('战技集火', '额外弹射1次');
      if (two) {
        line('消灭风化目标', '全体风化 +1层');
      }
      if (four) {
        line('战技命中5层风化', '每段引爆8%');
      }
      if (six) {
        rate = 15;
        line('每层风化', '倍率 +15%');
      }
      break;
    case 1218: {
      const layers = mode.includes('满层结界') ? (six ? 9 : 5) : Number(mode.match(/烬煨(\d)层/)?.[1] ?? 1);

      bonus = 0.4;
      rate = two ? 300 : 0;
      pen = six ? layers * 0.03 : 0;
      line('目标已有烬煨', '伤害 +40%');
      if (two) {
        line('烬煨倍率', '+300%');
      }
      if (four) {
        line('结界内敌方攻击', '−15%');
      }
      if (six) {
        line(layers + '层烬煨', '全属性减抗 ' + layers * 3 + '%');
      }
      notes.push('按已有层数计算，不追加本次叠层。未选层数时按1层，仅计星魂效果。');
      break;
    }
    case 1004:
      line(pro ? '失重目标 · 战技或终结技' : '终结技后2次普攻或战技', pro ? '终结技倍率 ×40%' : '附伤单列');
      if (two) {
        line('天赋触发', '能量 +3');
      }
      if (four && pro) {
        pen = 0.3;
      }
      if (four) {
        line(pro ? '失重目标' : '战技减速', pro ? '全属性减抗30%' : '基础概率 +35%');
      }
      if (six) {
        line(pro ? '减速目标 · 战技与终结技' : '战技集火', pro ? '暴击 +30% · 暴伤 +60%' : '额外弹射1次');
      }
      break;
    case 1406:
      attack = 0.8 * base;
      vulnerability = two ? 0.3 : 0;
      line('触发追击后', '攻击力 +80%');
      line('记录效率', '原值的150%');
      if (two) {
        line('二魂已命中', '易伤 +30%');
      }
      if (four) {
        line('老主顾受击', '附伤 50%攻击');
      }
      if (six) {
        line('天赋追击', '伤害 +350%');
        notes.push('追击额外记录16%非溢出伤害，清空后返还20%。');
      }
      notes.push('手填数值按最终记录值处理，记录效率不再重复乘算。');
      break;
    case 1006:
      line('按5个负面效果', '终结技回能35点');
      if (two) {
        vulnerability = pro ? 0.2 : 0;
        line('敌人入场', pro ? '易伤 +20%' : '效果抵抗 −20%');
      }
      if (four) {
        line('终结技后附伤', '20%攻击 ×5次');
      }
      if (six) {
        bonus = 1;
        line('负面效果增伤', '+100%');
      }
      break;
    case 1307:
      pen = 0.25;
      line('目标风化', '风属性减抗25%');
      if (two) {
        line(pro ? '敌人入场' : '消灭奥迹目标', pro ? '30层奥迹' : '相邻目标6层奥迹');
      }
      if (four) {
        vulnerability = pro ? 0.2 : 0;
        line('揭露期间', pro ? '额外易伤 +20%' : '效果抵抗 −10%');
      }
      if (six) {
        line('奥迹额外叠层', pro ? '上限 +20层' : '50%概率 +1层');
      }
      break;
  }
  if ((id === 1406 || (id === 1111 && four)) && !(Number.isFinite(base) && base > 0)) {
    return '星魂加攻需要基础攻击力，请刷新面板。';
  }
  const slow = (s: Skill) => id === 1004 && pro && six && (s.slot === 'e' || s.slot === 'q');

  function skill(s: Skill) {
    const amp = s.dot ? dotBonus : id === 1406 && six && s.slot === 't' && !s.additional ? 3.5 : 0;

    return { add: 0, amp, critical: slow(s) ? 0.6 : 0, pierce: 0, ignore: 0, atk: 0, ratio: 1, life: 1, hits: undefined, truth: 0, scale: 1, enemy: 0 };
  }
  function apply(skills: Skill[]) {
    for (const [i, s] of skills.entries()) {
      if (s.dot && rate) {
        skills[i] = { ...s, rates: s.rates.map(n => n + rate * (s.layers ?? 1)) };
      }
      if (id === 1004 && !pro && six && s.title.includes('集火')) {
        skills[i] = { ...s, rates: s.rates.map(n => (n * 4) / 3) };
      }
    }
    const by = (slot: Skill['slot']) => skills.find(s => s.slot === slot)!;
    const additional = (title: string, rates: number[]) => skills.push({ title, slot: 't', bonus: by('a').bonus, additional: true, soulOnly: true, rates });

    if (id === 1004) {
      const hit = (slot: Skill['slot'], title: string, factor: number) => {
        const n = by(slot).rates[(a.talent?.[slot as 'a' | 'e' | 'q'] ?? 0) - 1];

        if (n) {
          additional(title, [n * factor]);
        }
      };

      if (pro) {
        hit('q', '失重 · 每目标附伤', 0.4);
      } else {
        hit('a', '普攻后附伤', 0.5);
        hit('e', '战技后附伤', 0.8);
      }
    }
    if (id === 1406 && four) {
      additional('老主顾 · 每次受击', [50]);
    }
    if (id === 1006 && four) {
      additional('终结技附伤 · 五次合计', [100]);
    }
    if (id === 1108) {
      const e = by('e');

      skills.push({ ...e, title: '战技 · 六段集火', soulOnly: true, rates: e.rates.map(n => n * 6) });
    }
    if ((id === 1108 && four) || (id === 1111 && six)) {
      const s = skills.find(x => x.dot && (id === 1111 || x.layers === 5))!;

      skills.push({
        ...s,
        title: id === 1111 ? '六魂裂伤 · 每段额外' : '五层风化 · 每段引爆',
        soulOnly: true,
        counterLevel: true,
        rates: s.rates.map(n => n * 0.08)
      });
    }
    if (id === 1307 && pro && two) {
      const dots = skills.filter(x => x.dot),
        last = dots[dots.length - 1];

      for (const layers of six ? [30, 70] : [30]) {
        skills.push({
          ...last,
          layers,
          title: '奥迹 · ' + layers + ' 层',
          counterLevel: true,
          soulOnly: true,
          rates: last.rates.map((n, i) => n + ((layers - 50) * (dots[1].rates[i] - dots[0].rates[i])) / 2)
        });
      }
    }
  }

  return {
    title: '虚无 · 星魂 ' + rank,
    extra: '按下列条件估算',
    lines,
    notes,
    attack,
    bonus,
    crit: 0,
    cd: 0,
    pen,
    ignore: 0,
    vulnerability,
    dotBonus,
    dotTaken,
    skill,
    apply,
    slow
  };
}
