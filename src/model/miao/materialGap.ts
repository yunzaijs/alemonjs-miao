import { growth } from './growth.js';
import { rawSrCharacter } from './srData.js';

type Need = { id: string; name: string; icon?: string; num: number };
type Stock = { id: string; amount: number };
export interface StockSnapshot {
  roleId: number;
  items: Stock[];
  isCurrent: () => Promise<boolean>;
}
export function stockRoleId(name: string) {
  const id = Number(rawSrCharacter(name)?.id);

  // 记忆等旧图鉴按命途合并；账号接口区分星和穹的编号。
  return /^穹·/.test(name) && [8002, 8004, 8006, 8008, 8010].includes(id) ? id - 1 : id;
}
export function materialGap(name: string, needs: Need[][], snapshot: Pick<StockSnapshot, 'roleId' | 'items'>) {
  if (snapshot.roleId !== stockRoleId(name)) {
    return;
  }
  const stock = new Map<string, number>();

  for (const item of snapshot.items) {
    if (!Number.isSafeInteger(item.amount) || item.amount < 0) {
      continue;
    }
    stock.set(String(item.id), item.amount);
  }
  const rows = needs.flat().map(({ id, name, icon, num }) => {
    const owned = stock.get(id);

    return { id, name, icon, num, owned, gap: owned === undefined ? undefined : Math.max(0, num - owned) };
  });
  const known = rows.filter(x => x.owned !== undefined).length;

  if (!known) {
    return;
  }
  const enough = rows.filter(x => x.gap === 0).length;

  return { rows, known, enough, lacking: known - enough, unknown: rows.length - known };
}
export type MaterialGap = NonNullable<ReturnType<typeof materialGap>>;

export function remainingTraining(name: string, args: string) {
  const path = rawSrCharacter(name)?.path;
  const extra = path === '记忆' ? ['忆灵技', '忆灵天赋'] : path === '欢愉' ? ['欢愉技'] : [];
  const order = ['普攻', '战技', '终结技', '天赋', ...extra];

  const parts = args.trim().split(/[到至]/);
  const [start, end] = parts.map(x => x.trim().split(/[\s,，]+/));
  const only = start.length === 1 && end?.length === 1;
  const width = only ? 1 : order.length + 1;
  const valid = (fields: string[]) => /^\d{1,2}\+?$/.test(fields[0]) && fields.length === width && fields.slice(1).every(x => /^\d{1,2}$/.test(x));

  if (parts.length > 2 || !valid(start) || (end && !valid(end))) {
    return (
      '只算晋阶可发 /星铁' +
      name +
      '剩余缺口 60 到 70+。含技能请填角色等级、' +
      order.join('、') +
      '，扣除星魂加成，临界等级已突破加 +。例如 /星铁' +
      name +
      '剩余缺口 70+ 4 6 6 6' +
      ' 4'.repeat(extra.length) +
      '。默认升满，指定目标时在「到」后按相同顺序填写。'
    );
  }
  const step = ([role, ...skills]: string[]) => [role, 1, ...skills].join(' ');
  const budget = growth('sr', name, step(start) + ' 到 ' + (end ? step(end) : '80 1'), only);

  if (typeof budget === 'string') {
    return budget.includes('缺少逐级行迹费用') ? '缺少逐级行迹费用，可单算晋阶或用 /星铁' + name + '材料缺口 查看从零培养需求。' : budget;
  }
  if (budget.promoted.some((promoted, i) => promoted && ![start, end][i]?.[0].endsWith('+'))) {
    return '技能等级需要已晋阶的角色，请确认已突破并在等级后加 +。';
  }
  if (!budget.rows.length) {
    return end ? '该区间没有新增晋阶或技能材料消耗。角色升级经验和信用点不计入缺口。' : '晋阶与可升级技能均已完成，无需再准备这部分材料。';
  }
  const skills = only ? [] : order.map((name, i) => ({ name, from: budget.from[i + 2], to: budget.to[i + 2] }));

  return {
    counts: budget.materialCounts,
    label: 'Lv.' + start[0] + ' → ' + (end?.[0] ?? 80) + ' · ' + (only ? '仅晋阶' : end ? '指定目标' : '晋阶与技能升满'),
    skills
  };
}
export type TrainingPlan = Exclude<ReturnType<typeof remainingTraining>, string>;
