import { healingCone } from './healingCone';
import type { ProfileAvatar } from './enka';
import { joyBase, tables } from './damageTables';

interface ElationInput {
  record?: { value: number; targets: number };
  soul?: ReturnType<typeof import('./elationSouls').elationSouls>;
  enemy: number;
  allIgnore: number;
  baseline: { rate: number; cd: number; vulnerable: number };
  resistFactor: number;
  rate: number;
  cd: number;
  vulnerable: number;
  cone?: { name: string; first: number; second: number };
}
export function elation(actor: ProfileAvatar, ctx: ElationInput) {
  const spec = tables[actor.id]?.joy;

  if (!spec) {
    return;
  }
  const rows: { label: string; value: string }[] = [];
  const show = (label: string, value: string) => rows.push({ label, value });
  const pct = (x: number) => Number((100 * x).toFixed(3)) + '%';
  const soul = ctx.soul;

  if (soul) {
    rows.push(...soul.rows);
  }
  const stats = actor.combat ?? {};
  const panel = stats.elation ?? stats.joy;
  const known = Number.isFinite(panel) && panel >= 0;
  const first = (ctx.cone?.first ?? 0) / 100;
  let bonus = 0,
    ignore = 0,
    amp = 0;

  switch (ctx.cone?.name) {
    case '未来，有我们一起':
    case '嗤笑':
      bonus = first;
      break;
    case '今日好手气':
      bonus = 2 * first;
      break;
    case '花花世界迷人眼':
      ignore = 4 * first;
      bonus = ctx.cone.second / 100;
      show('战技点上限', '+1');
      break;
    case '欢迎来到银河城':
    case '放个短假':
      ignore = first;
      break;
    case '菇菇嘎嘎历险记':
      amp = first;
      break;
    case '献给明日的色彩': {
      const care = healingCone(actor);

      if (typeof care !== 'string' && care.extra.length) {
        show('欢愉技 · 全队每人治疗', '+' + Math.round(care.extra[0].raw * (1 + (stats.heal_rate ?? 0))));
      }
      break;
    }
    case '当第一声「阿哈」响起':
      show('获得笑点', '+' + ctx.cone.first + ' · 间隔 ' + ctx.cone.second + ' 回合');
      break;
    case '欢愉满溢祝福':
      show('指定队友欢愉度', '+' + pct(first));
      break;
    case '当她决定看见':
      show('自身回能效率', '+' + pct(first));
      break;
    case '向浪花掷下盛夏':
      show('风口 · 速度', '+' + pct(first));
      break;
    case '邂逅于下一个花季':
      show(
        '超出 120 能量 · 额外回能效率',
        '+' + pct(Math.min(36, Math.max(0, Math.floor(((spec.energy ?? (actor.id === 1501 ? 160 : 180)) - 120) / 10))) * 0.003)
      );
      break;
  }
  if (actor.id === 1511 && ctx.cone?.name === '在世界尽头相会吧！') {
    show('星神在场 · 额外暴击伤害', '+' + pct(first));
  }
  const convert = actor.id === 1505 && (actor.passiveLevel ?? 0) > 0 ? 0.2 : 0;

  if (convert) {
    show('天赋 · 暴伤转欢愉度', '+' + pct(ctx.cd * convert));
  }
  const switchBonus = ctx.cone?.name === '向浪花掷下盛夏' ? ctx.cone.second / 100 : 0;

  if (actor.id === 1506 && switchBonus) {
    bonus += switchBonus;
    show('切换至强化技 · 潮流', '+' + pct(switchBonus));
  }
  const boost = soul?.joy ?? 0;
  const intrinsicIgnore = (soul?.ignore ?? 0) + (soul?.joyIgnore ?? 0);
  const joy = (known ? panel : 0) + bonus + boost + convert * ctx.cd;

  show('欢愉度' + (known ? '' : ' · 面板缺失，按 0 起算'), pct(joy));
  if (ignore) {
    show('欢愉技无视防御', pct(ignore));
  }
  if (amp) {
    show('欢愉伤害易伤', '+' + pct(amp));
  }
  const lv = actor.elationLevel ?? 0;
  const base = joyBase[actor.level - 1];

  if (!base || !Number.isInteger(lv) || !spec.area[lv - 1] || (spec.hits > 0 && !spec.bounce[lv - 1])) {
    show('欢愉技等级或角色等级缺失', '暂不估算');

    return rows;
  }
  const truth = spec.teamTruth?.[lv - 1];

  if (truth) {
    const factor = (truth * (soul?.truthScale ?? 1)) / 100;

    show('全队非真伤 · 转换倍率', pct(factor));
    if (ctx.record) {
      const { value, targets } = ctx.record;
      const total = value * factor;
      const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

      show('本次阿哈时刻 · 全队非真伤', fmt(value));
      show('真实伤害 · 合计', fmt(total));
      show(targets + ' 个目标 · 每个目标真伤', fmt(total / targets));
    }
  }
  if (spec.team) {
    for (const [i, rates] of spec.team.entries()) {
      show('队内欢愉 ' + (i + 1) + (i === 3 ? ' 人及以上' : ' 人') + ' · 附伤倍率', pct((rates[lv - 1] * (soul?.ratio ?? 1)) / 100));
    }

    return rows;
  }
  const ratio = ((spec.area[lv - 1] + (soul?.hits ?? spec.hits) * (spec.bounce[lv - 1] ?? 0)) * (soul?.ratio ?? 1)) / 100;
  const defense = (actor.level + 20) / (actor.level + 20 + (ctx.enemy + 20) * Math.max(0, 1 - intrinsicIgnore - ignore - ctx.allIgnore));
  const whisper = actor.id === 1502 ? 0.16 : 0;

  if (whisper) {
    show('凶星低语 · 本次已生效', pct(whisper));
  }
  show(spec.title + ' Lv.' + lv, '合计 ' + pct(ratio));
  const estimate = (buff: number, factor: number, ampValue: number, rate: number, cd: number) => {
    return base * (1 + (soul?.laugh ?? 0)) * (1 + buff) * factor * ctx.resistFactor * (1 + ampValue + whisper) * (1 + rate * cd);
  };
  const hit = estimate(joy, defense, ctx.vulnerable + amp, ctx.rate, ctx.cd);
  const original = estimate(
    (known ? panel : 0) + boost + convert * ctx.baseline.cd,
    (actor.level + 20) / (actor.level + 20 + (ctx.enemy + 20) * (1 - intrinsicIgnore)),
    ctx.baseline.vulnerable,
    ctx.baseline.rate,
    ctx.baseline.cd
  );

  if (ctx.cone) {
    show('单体期望对照', soul ? '同星魂 · 光锥前后' : '面板 → 光锥触发后');
  }
  const compare = (label: string, points: number, multiple: number, extra = 0) => {
    const damage = (n: number) => Math.round(n * multiple * (1 + (5 * points) / (points + 240))).toLocaleString('en-US');
    const expected = damage(extra ? estimate(joy + extra, defense, ctx.vulnerable + amp, ctx.rate, ctx.cd) : hit);

    show(label, ctx.cone ? damage(original) + ' → ' + expected : expected);
  };

  for (const points of [20, 80]) {
    compare(points + ' 笑点 · 单体期望', points * (soul?.points ?? 1), ratio);
  }
  if (soul?.extraTurn) {
    compare('终结技额外回合 · 40 笑点', 40, ratio * soul.extraTurn);
  }
  if (soul?.maxLaugh) {
    compare('80 笑点 · 1000 好活当赏', 80, (ratio * (1 + soul.maxLaugh)) / (1 + soul.laugh));
  }
  const alt = spec.alternate;

  if (alt) {
    const i = (actor.alternateElationLevel ?? 0) - 1;

    if (!Number.isInteger(i) || !alt.heat[i]) {
      show('强化欢愉技等级缺失', '暂不估算');
    } else {
      show(alt.title + ' Lv.' + (i + 1), '80 笑点');
      if (switchBonus) {
        show('切换至强化技 · 潮流', '+' + pct(switchBonus));
      }
      for (const heat of soul?.maxHeat === 50 ? [10, 30, 50] : [10, 30]) {
        const total = (alt.area[i] + alt.bounce[i] + heat * alt.heat[i]) / 100;

        compare(heat + ' 热意 · ' + pct(total), 80, total, switchBonus);
      }
    }
  }

  return rows;
}
