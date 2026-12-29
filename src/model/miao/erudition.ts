import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';

type Skill = SkillTable['skills'][number];
export const eruditionIds = new Set([1003, 1103, 1204, 1314, 1201, 1013]);

export function eruditionState(a: ProfileAvatar, table: SkillTable, rank: number) {
  const id = a.id,
    two = rank >= 2,
    four = rank >= 4,
    six = rank === 6;
  const lines: { label: string; value: string }[] = [];
  const notes: string[] = [];
  const line = (label: string, value: string) => lines.push({ label, value });
  let attack = 0,
    bonus = 0,
    crit = 0,
    cd = 0,
    pen = 0,
    ignore = 0;
  const base = a.combat!.atkBase;
  const tiles = table.tiles;
  const tileBoost = tiles?.bonus[(a.talent?.e ?? 0) - 1];
  const tileAttack = tiles?.attack[(a.passiveLevel ?? 0) - 1];
  const tileAtk = tileAttack && base > 0 && Number.isFinite(base) ? (base * tileAttack) / 100 : 0;

  switch (id) {
    case 1003:
      line('乘胜追击后2回合', '速度 +20%');
      if (two) {
        bonus = 0.15;
        line('目标生命 ≤50%', '伤害 +15%');
      }
      if (four) {
        line('战技击破', '额外充能1点');
      }
      if (six) {
        line('终结技 · 随机目标', '追加2次原伤害的40%');
      }
      break;
    case 1103:
      line('普攻 · 随机相邻1人', '主目标伤害的60%');
      if (two) {
        line('每次天赋附伤', '能量 +4');
      }
      if (four) {
        line('终结技 · 未触电目标', '100%基础概率触电');
      }
      if (six) {
        bonus = 0.3;
        line('目标已触电', '伤害 +30%');
      }
      break;
    case 1204:
      line('神君 · 单个相邻目标', '主倍率的50%');
      if (two) {
        line('神君行动后2回合', '普攻 / 战技 / 终结技 +20%');
      }
      if (four) {
        line('神君每段攻击后', '能量 +2');
      }
      if (six) {
        line('同一主目标 · 十段平均', '易伤 +28.8%');
        notes.push('每段后叠12%易伤，最多3层。十段集火按0、1、2、随后7段满层计算，相邻目标未叠层。');
      }
      break;
    case 1314: {
      const pawn = table.pawn?.[(a.passiveLevel ?? 0) - 1];

      line('天赋追击', '增伤32%');
      notes.push('收债人击中1名或2名敌人时额外获得2点或1点充能。');
      if (pawn) {
        cd = (pawn * 50) / 100;
        crit = two ? 0.18 : 0;
        line('当品 · 50层', '暴伤 +' + Number((pawn * 50).toFixed(2)) + '%' + (two ? ' · 暴击 +18%' : ''));
      } else {
        notes.push('缺少天赋等级，未模拟当品层数。');
      }
      if (four) {
        ignore = 0.12;
        line('终结技后3回合', '无视防御12%');
      }
      if (six) {
        pen = 0.2;
        line('场上已有收债人', '量子抗性穿透 +20%');
      }
      break;
    }
    case 1201:
      if (tileAtk) {
        line('暗杠 · 强化普攻', '攻击 +' + Math.round(tileAtk));
      } else {
        notes.push('缺少天赋等级或基础攻击，未列暗杠。');
      }
      if (tileBoost) {
        line('强化普攻 · 战技4层', '增伤' + Number((tileBoost * 4).toFixed(2)) + '%');
      } else {
        notes.push('缺少战技等级，未计抽牌增伤。');
      }
      if (rank) {
        line('四幺暗刻', '终结技增伤10%');
      }
      if (two) {
        line('每次抽牌', '能量 +1');
      }
      if (four) {
        line('不求人 · 固定概率24%', '按触发一次单列');
      }
      if (six) {
        line('强化普攻后', '恢复1战技点');
      }
      break;
    case 1013:
      line('目标生命 ≤50%', '普攻附加攻击40%');
      if (two) {
        crit = 0.15;
        line('天赋触发5次', '暴击率 +15%');
      }
      if (four) {
        line('天赋触发时', '伤害 +10%');
      }
      if (six) {
        if (!(base > 0 && Number.isFinite(base))) {
          return '黑塔六魂需要基础攻击力，请刷新面板。';
        }
        attack = base * 0.25;
        line('终结技后1回合', '攻击 +' + Math.round(attack));
      }
      break;
  }
  function skill(s: Skill) {
    let amp = 0,
      atk = 0,
      enemy = 0;

    if (id === 1204) {
      if (two && s.slot !== 't') {
        amp = 0.2;
      }
      if (six && s.action === 'lordTen') {
        enemy = 0.288;
      }
    }
    if (id === 1314 && s.slot === 't') {
      amp = 0.32;
    }
    if (id === 1013 && four && s.slot === 't' && !s.additional) {
      amp = 0.1;
    }
    if (id === 1201) {
      if (rank && s.slot === 'q') {
        amp = 0.1;
      }
      if (s.tiles) {
        atk = tileAtk;
        amp = ((tileBoost ?? 0) * 4) / 100;
      }
    }

    return { add: 0, amp, critical: 0, pierce: 0, ignore: 0, atk, ratio: 1, life: 1, hits: undefined, truth: 0, scale: 1, enemy };
  }

  return {
    title: rank ? '智识 · 星魂 ' + rank : '琼玉牌与暗杠',
    extra: '按下列条件估算',
    lines,
    notes,
    skill,
    attack,
    bonus,
    crit,
    cd,
    pen,
    ignore,
    vulnerability: 0,
    tileAtk
  };
}

export function appendEruditionSkills(skills: Skill[], table: SkillTable, a: ProfileAvatar, rank: number) {
  const basic = skills.find(s => s.slot === 'a');
  const lord = skills.find(s => s.slot === 't');

  if (a.id === 1204 && lord) {
    skills.push({ ...lord, title: '神君 · 相邻单段', counterLevel: true, soulOnly: true, rates: lord.rates.map(n => n / 2) });
  }
  if (a.id === 1103 && basic) {
    skills.push({ ...basic, title: '一魂 · 相邻目标', soulOnly: true, rates: basic.rates.map(n => n * 0.6) });
    if (table.shockHit) {
      skills.push({ slot: 't', title: '触电目标 · 天赋附伤', bonus: basic.bonus, counterLevel: true, additional: true, soulOnly: true, rates: table.shockHit });
    }
  }
  if (a.id === 1013 && a.talent?.a) {
    skills.push({ slot: 't', title: '一魂 · 普攻附伤', bonus: 'ice_dmg', additional: true, soulOnly: true, rates: [40] });
  }
  if (a.id === 1314 && table.debtor) {
    skills.push({ slot: 'e', title: '收债人 · 每目标附伤', bonus: 'quantum_dmg', additional: true, soulOnly: true, rates: table.debtor });
  }
  if (a.id === 1201 && rank >= 4) {
    for (const s of skills.filter(s => s.slot === 'a')) {
      skills.push({ ...s, title: '不求人 · ' + (s.tiles ? (s.side ? '相邻' : '强化主目标') : '门前清'), follow: true, soulOnly: true });
    }
  }
}
