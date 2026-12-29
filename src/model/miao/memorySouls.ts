import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export type MemoryTable = Record<string, { id: number; name: string; columns: number[][] }>;
export const memoryIds = new Set([8007, 8008, 1402, 1407, 1409, 1413, 1415]);
type Skill = SkillTable['skills'][number];

export function memoryState(a: ProfileAvatar, table: SkillTable, rank: number, record?: number) {
  const m = table.memory!;
  const c = a.combat!,
    id = a.id,
    two = rank >= 2,
    four = rank >= 4,
    six = rank === 6;
  const lines: { label: string; value: string }[] = [],
    notes: string[] = [],
    extra: Skill[] = [];
  const line = (label: string, value: string) => lines.push({ label, value });
  const pct = (v: number) => Number((v * 100).toFixed(3)) + '%';
  const lvl = (k: string) => k.startsWith('me') ? a.memoSkill : k.startsWith('mt') ? a.memoTalent : k === 't' ? a.passiveLevel : a.talent?.[k[0] as 'a' | 'e' | 'q'];
  const val = (k: string, i = 0) => m[k]?.columns[i]?.[(lvl(k) ?? 0) - 1] ?? 0;

  function row(key: string, title: string, ratio: number, action: string, pet = true) {
    const lv = lvl(key);

    if (!lv || !Number.isInteger(lv) || lv < 1 || !ratio || !Number.isFinite(ratio)) {
      return;
    }
    const slot = key.startsWith('m') ? 't' : (key[0] as 'a' | 'e' | 'q');
    const memoLabel = key.startsWith('mt') ? '忆灵天赋' : slot === 't' ? '忆灵技' : slot === 'q' ? '终结技' : slot === 'a' ? '强化普攻' : '强化战技';

    extra.push({ title, slot, action, memoLabel, memoLevel: lv, memoPet: pet, bonus: table.skills[0].bonus, rates: Array(lv).fill(ratio * 100) });
  }
  const stacks = four ? 7 : 6;
  let pen = 0,
    bonus = 0,
    crit = 0,
    cd = 0,
    ignore = 0,
    vulnerability = 0;

  if (!val('me')) {
    notes.push('未确认忆灵技等级，省略对应伤害。');
  }
  if (id === 1407 && !val('mt2')) {
    notes.push('缺少死龙忆灵天赋等级，未估算离场弹射。');
  }
  if (id === 1415 && val('mt') && !(c.hpBase > 0)) {
    notes.push('缺少基础生命，未计德谬歌在场时的生命提升。');
  }
  if (!val('mt') && m.mt) {
    notes.push('未确认忆灵天赋等级，不加对应天赋。');
  }
  switch (id) {
    case 8007:
    case 8008: {
      line('迷迷 · 冰属性', '声援施加给自身');
      if (rank) {
        crit = 0.1;
      }
      if (val('mt')) {
        cd = c.crit_dmg * val('mt') + val('mt', 1);
        line('全队暴伤', '+' + pct(cd));
      }
      if (val('me2')) {
        line('声援 · 附加真伤', pct(val('me2')));
      }
      if (rank) {
        line('声援覆盖双方', '暴击率 +10%');
      }
      if (two) {
        line('其他忆灵行动', '每回合回能8点');
      }
      if (four) {
        line('零能量上限队友', '真伤倍率额外 +6%');
      }
      if (six) {
        line('终结技', '固定暴击率100%');
      }
      row('q', '迷迷 · 全体每人', val('q'), 'memUlt');
      row('a2', '连携 · 开拓者', val('a2'), 'link', false);
      row('a2', '连携 · 迷迷', val('a2', 1), 'link');
      row('me', '坏人！麻烦！ · 四段集火与末击', 4 * val('me') + val('me', 1), 'bounce');
      notes.push('迷迷沿用开拓者攻击与双暴，声援只加一次。未加零能量上限队友的额外真伤。');
      break;
    }
    case 1402: {
      const speed = c.spd,
        base = c.spdBase;
      const master = speed > 0 && base > 0 && val('q') ? speed + base * val('q') * stacks : 0;
      const puppet = speed > 0 && val('mt') ? speed * 0.35 + val('mt') * stacks : 0;

      if (rank) {
        vulnerability = 0.15;
      }
      if (two) {
        ignore = 0.42;
      }
      if (rank) {
        line('间隙织线', '易伤15% · 回能20点');
      }
      if (two) {
        line('连续行动3层', '无视防御42%');
      }
      line('至高之姿 · ' + stacks + '层', '连携两人分列');
      const fmt = (x: number) => (x ? String(Number(x.toFixed(2))) : '—');

      line('本人 / 衣匠速度', fmt(master) + ' / ' + fmt(puppet));
      if (six) {
        line('至高之姿', '雷属性穿透20%');
      }
      row('a2', '孤锋千吻 · 本人主目标', val('a2'), 'link', false);
      row('a2', '孤锋千吻 · 衣匠主目标', val('a2', 1), 'link');
      row('a2', '孤锋千吻 · 本人相邻', val('a2', 2), 'link', false);
      row('a2', '孤锋千吻 · 衣匠相邻', val('a2', 3), 'link');
      row('me', '刺纹之陷 · 主目标', val('me'), 'needle');
      row('me', '刺纹之陷 · 相邻', val('me', 1), 'needle');
      notes.push('衣匠沿用本人攻击与双暴，按自身面板速度的35%起算。普通普攻在至高之姿前。未计速度转攻击行迹。');
      break;
    }
    case 1407: {
      line('死龙在场', '连携两段分列');
      if (rank) {
        line('目标生命 ≤50%', '指定技能 ×140%');
      }
      if (two) {
        line('召唤死龙', '炽意2层 · 行动提前');
      }
      if (four) {
        line('全队受治疗量', '+20%');
      }
      if (six) {
        pen = 0.2;
        line('量子穿透 +20%', '离场弹射 +3次');
      }
      row('e2', '冥龙环拥 · 遐蝶', val('e2'), 'dragon', false);
      row('e2', '冥龙环拥 · 死龙', val('e2', 1), 'dragon');
      row('me', '冥茫爪痕 · 每人', val('me'), 'dragon');
      for (let i = 0; i < 3; i++) {
        row('me2', '焰息 · 第' + (i + 1) + '次', val('me2', i), 'dragon');
      }
      const count = six ? 9 : 6;

      row('mt2', '死龙消失 · ' + count + '段集火', val('mt2') * count, 'dragon');
      notes.push('强化战技与死龙按遗世冥域生效、天赋三层。普通普攻和战技按召唤前。弹射按单敌上限。');
      break;
    }
    case 1413: {
      if (two) {
        cd = 0.4;
      }
      if (six) {
        pen = 0.2;
      }
      bonus = val('mt');
      line('长夜生命', '本人生命上限50%');
      if (rank) {
        line('场上仅1名敌人', '忆灵伤害 ×150%');
      }
      if (two) {
        line('本人和长夜', '暴伤 +40%');
      }
      if (four) {
        line('长夜击破效率', '+50%');
      }
      if (six) {
        line('全队穿透 +20%', '返还30%忆质');
      }
      row('q', '长夜 · 进入至暗之前', val('q') * 0.5, 'nightUlt');
      row('me', '追忆 · 0点忆质', val('me') * 0.5, 'night');
      row('me', '追忆 · 12点忆质', (val('me') + 3 * val('me', 1)) * 0.5, 'night');
      row('me2', '迷梦 · 16点忆质', val('me2') * 8, 'night');
      notes.push('倍率折算为本人生命的比例。忆灵技按至暗期间，终结技首击不含本次至暗。战技按本人暴伤转化，未计失血叠层。');
      break;
    }
    case 1415: {
      bonus = val('t');
      line('结界真伤', pct(val('e') + (two && val('e') ? 0.24 : 0)));
      if (rank) {
        line('真我 · 追忆 +6', '额外弹射12次');
      }
      if (two) {
        line('4名角色已获增益', '真伤倍率 +24%');
      }
      if (four) {
        line('舞曲后 · 每层 +6%', '另列24层集火');
      }
      if (six) {
        line('德谬歌在场', '首次舞曲后减防20%');
      }
      row('a2', '向着爱与明天 · 主目标', val('a2') + val('a2', 1), 'poem', false);
      row('me', '花与箭 · 全体每人', val('me'), 'poem');
      const hits = rank ? 15 : 3;

      if (val('me2')) {
        row('me2', '真我 · ' + hits + '次弹射与群攻', val('me') + hits * val('me2'), 'poem');
        if (four) {
          row('me2', '真我 · 满24层集火', val('me') + hits * (val('me2') + 1.44), 'poem');
          extra[extra.length - 1].soulOnly = true;
        }
      }
      if (six) {
        ignore = 0.2;
      }
      notes.push('按3名队友提供追忆，弹射全中单敌。集火已含群攻。强化普攻与德谬歌计入终结技暴击，普通普攻按终结技前。');
      break;
    }
    case 1409: {
      if (six) {
        pen = 0.2;
      }
      line('小伊卡 · 累计治疗', record ? String(record) : '未填写');
      if (rank) {
        line('雨过天晴', '全队生命额外 +50%');
      }
      if (two) {
        line('生命降低后2回合', '速度 +30%');
      }
      if (four && a.stormTrace && c.spd > 200) {
        cd = Math.min(200, Math.floor(c.spd - 200)) * 0.02;
        line('暴风停歇 · 额外暴伤', '+' + pct(cd));
      }
      if (six) {
        line('小伊卡 · 全队穿透20%', '清除累计治疗12%');
      }
      if (record && val('me')) {
        row('me', '乌云快走开 · 每人', val('me'), 'rain');
      }
      notes.push(record ? '小伊卡按手填累计治疗、天赋三层估算。' : '可在伤害后填写「累计治疗50000」计算小伊卡伤害。');
      break;
    }
  }
  function skill(s: Skill) {
    const pet = s.memoPet;
    let amp = 0,
      pierce = 0,
      scale = 1,
      critical = 0,
      enemy = 0,
      truth = 0,
      life = 1;

    if ((id === 8007 || id === 8008) && val('me2')) {
      truth = val('me2');
    }
    if (id === 1407 && s.action === 'dragon') {
      amp = 3 * val('t');
      pierce = val('q');
      if (rank) {
        scale = 1.4;
      }
    }
    if (id === 1413 && pet) {
      if (rank) {
        scale = 1.5;
      }
      critical = (c.crit_dmg + cd) * val('e');
      if (s.action === 'night') {
        amp = val('q', 2);
        enemy = val('q', 1);
      }
    }
    if (id === 1415) {
      if (val('e')) {
        truth = val('e') + (two ? 0.24 : 0);
      }
      if (s.action === 'poem' && c.hpBase > 0 && c.hp > 0) {
        life += (c.hpBase * val('mt')) / c.hp;
      }
    }
    if (id === 1402 && s.action === 'link' && six && val('q')) {
      const speed = pet ? (val('mt') ? c.spd * 0.35 + val('mt') * 7 : 0) : c.spd + c.spdBase * val('q') * 7;

      amp = speed > 320 ? 0.6 : speed > 240 ? 0.3 : speed > 160 ? 0.1 : 0;
    }
    if (id === 1402 && six && s.action && val('q')) {
      pierce = 0.2;
    }
    if (id === 1409 && pet) {
      amp = 3 * val('t');
    }

    return { add: 0, amp, critical, pierce, ignore: id === 1415 && !s.action ? -ignore : 0, atk: 0, ratio: 1, life, hits: undefined, truth, scale, enemy };
  }

  return {
    title: rank ? '记忆 · 星魂 ' + rank : '忆灵与连携',
    extra: '单目标估算',
    notes,
    lines,
    attack: 0,
    bonus,
    crit,
    cd,
    pen,
    ignore,
    vulnerability,
    skill,
    extraRows: extra,
    rate: (s: Skill) => (s.action === 'memUlt' && six ? 1 : s.action === 'poem' ? val('q') : 0)
  };
}
