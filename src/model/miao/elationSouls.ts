// 单次技能快照。命中次数、点数与增笑分别结算，不把队友属性带入本人面板。
export function elationSouls(id: number, rank: number) {
  const rows: { label: string; value: string }[] = [];
  const show = (label: string, value: string) => rows.push({ label, value });
  const s = {
    rows,
    crit: 0,
    cd: 0,
    pen: 0,
    ignore: 0,
    taken: 0,
    joy: 0,
    joyIgnore: 0,
    laugh: 0,
    ratio: 1,
    points: 1,
    hits: undefined as number | undefined,
    extraTurn: 0,
    maxHeat: 30,
    truthScale: 1,
    maxLaugh: 0
  };

  if (!rank) {
    return s;
  }
  switch (id) {
    case 1501:
      s.pen = rank === 6 ? 0.35 : 0.15;
      show('持有至少 10 笑点 · 穿透', rank === 6 ? '+35%' : '+15%');
      if (rank >= 2) {
        s.cd = 0.4;
        show('消耗 4 爆点 · 暴伤', '+40%');
      }
      if (rank >= 4) {
        s.joy = 0.36;
        show('终结技后 · 欢愉度', '+36%');
      }
      if (rank === 6) {
        s.hits = 40;
        show('20 / 80 笑点 · 额外命中', '40 次');
      }
      break;
    case 1502:
      s.joyIgnore = 0.2;
      show('欢愉伤害 · 无视防御', '20%');
      if (rank >= 2) {
        s.joy = 0.16;
        show('结界 · 速度 / 欢愉度', '+12% / +16%');
      }
      s.extraTurn = rank >= 4 ? 1.5 : 1;
      if (rank === 6) {
        s.laugh = 0.25;
        s.ratio = 2;
        show('增笑 / 欢愉技倍率', '+25% / ×2');
      }
      break;
    case 1503:
      show('队内欢愉 2 / 3 / 4+ 人', '欢愉度 +10 / 20 / 60%');
      show('致命伤害 · 每战 2 次', '回复目标生命上限 50%');
      if (rank >= 2) {
        show('全队欢愉伤害', '增笑 +15%');
      }
      if (rank >= 4) {
        s.ratio = 2;
        show('队友下次攻击 · 附伤倍率', '×2');
      }
      if (rank === 6) {
        s.pen = 0.2;
        show('深度学习 · 全队穿透', '+20%');
        show('强化普攻 · 取美学底本属性', '冰欢愉附伤 240%');
      }
      break;
    case 1505:
      s.pen = 0.2;
      show('抗性穿透 / 狐狸老师攻击后', '+20% / 追加一次欢愉技');
      if (rank >= 2) {
        s.cd = 0.36;
        show('暴击伤害', '+36%');
      }
      if (rank >= 4) {
        s.ignore = 0.15;
        show('无视防御', '15%');
      }
      if (rank === 6) {
        s.laugh = 0.15;
        s.maxLaugh = 0.35;
        show('增笑 · 0 至 1000 好活当赏', '+15% 至 +35%');
      }
      break;
    case 1506:
      s.taken = 0.2;
      show('结界 · 易伤', '+20%');
      if (rank >= 2) {
        show('隐藏分每提高 120 点', '额外行动 1 次');
      }
      if (rank >= 4) {
        s.points = 6;
        show('崩坏级伤害演示 · 计入笑点', '原值 + 5 倍');
      }
      if (rank === 6) {
        s.pen = 0.2;
        show('目标基础抗性 0 · 减抗', '20%');
        show('强化普攻期间 · 仅欢愉段', '增笑 +50% · 未计盲盒');
      }
      break;
    case 1511:
      s.laugh = 0.15;
      show('星神在场 · 增笑', '+15%');
      if (rank >= 2) {
        s.crit = 0.2;
        s.ignore = 0.6;
        show('欢愉万相 · 暴击 / 无视防御', '+20% / 60%');
      }
      if (rank >= 4) {
        s.truthScale = 1.25;
      }
      if (rank === 6) {
        show('首次终结技后', '获得 100 笑点');
      }
      break;
    case 1513:
      s.pen = 0.24;
      show('抗性穿透 / 触发热意', '+24% / 每 10 点');
      if (rank >= 2) {
        s.maxHeat = 50;
        show('热意上限 / 欢愉技后', '50 / +4');
      }
      if (rank >= 4) {
        s.ignore = 0.18;
        show('施放战技后 · 无视防御', '18%');
      }
      if (rank === 6) {
        s.laugh = 0.25;
        show('增笑 / 两次欢愉技后', '+25% / 固定强化');
      }
      break;
    case 8009:
    case 8010:
      show('3 层战技 · 终结技好活当赏', '+6 点');
      if (rank >= 2) {
        show('指定队友 · 欢愉度', '+12%');
      }
      if (rank >= 4) {
        s.taken = 0.1;
        show('欢愉技生效后 · 易伤', '+10%');
      }
      if (rank === 6) {
        s.cd = 1;
        show('欢愉技生效后 · 暴伤', '+100%');
      }
      break;
  }

  return s;
}
