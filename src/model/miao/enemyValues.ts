import { enemyData } from './enemyData';
type Ratio = number | { enemy: string[]; value: number }[];
type Factor = { Factors: string | string[]; Level?: number; HPRatioValue?: Ratio; ATKRatioValue?: Ratio };
const {
  actors,
  curves,
  factors
}: {
  actors: [string, string[], string, number, string, number][];
  curves: Record<string, (number | null)[]>;
  factors: Record<string, Factor[]>;
} = JSON.parse(enemyData);

function ratio(v: Ratio | undefined, name: string) {
  if (typeof v === 'number') {
    return v;
  }

  return v?.find(r => r.enemy.includes(name))?.value ?? v?.find(r => !r.enemy.length)?.value ?? 1;
}
export function enemyValues(input: string, defaultLevel = 90) {
  const parts = input
    .trim()
    .replace(/生命值|攻击力/g, ' ')
    .replace(/(\d+)级/g, ' $1级 ')
    .trim()
    .split(/\s+/);
  const levels = parts.filter(s => /^\d+级$/.test(s));
  const explicit = levels[0] ? Number(levels[0].slice(0, -1)) : undefined;

  if (levels.length > 1) {
    return '请只指定一个等级。';
  }
  let scene: number | undefined;
  const applied = new Set<Factor>();
  const names: string[] = [];

  for (const word of parts) {
    if (levels.includes(word)) {
      continue;
    }
    const found = Object.values(factors)
      .flat()
      .filter(x => [x.Factors].flat().includes(word));

    if (!found.length) {
      names.push(word);
    }
    for (const f of found) {
      if (f.Level && scene !== undefined) {
        return '请只选择一个副本或深渊房间。';
      }
      if (f.Level) {
        scene = f.Level;
      }
      applied.add(f);
    }
  }
  if ([...applied].filter(f => f.HPRatioValue && /^\d人$/.test(String(f.Factors))).length > 1) {
    return '请只指定一次队伍人数。';
  }
  const level = explicit ?? scene ?? defaultLevel;

  if (!Number.isInteger(level) || level < 1 || level > 200) {
    return '等级范围为 1 至 200，请指定等级。';
  }
  if (names.length !== 1) {
    return '示例 /原神敌人属性 无相之火 90级 2人，修饰因子之间用空格。';
  }
  const name = names[0];
  const exact = actors.filter(a => a[0] === name);
  const hits = exact.length ? exact : actors.filter(a => a[1].includes(name));

  if (hits.length !== 1) {
    const candidates = (hits.length ? hits : actors.filter(a => a[0].includes(name))).slice(0, 6).map(a => a[0]);

    return candidates.length ? '请指定完整名称，如 ' + candidates.join('、') : '未找到敌人或修饰因子，请检查名称。';
  }
  const [title, , hp, hpm, atk, atkm] = hits[0];
  const byLabel = new Map<string, { label: string; hp: number; atk: number }>();

  for (const f of applied) {
    const label = [f.Factors].flat()[0];
    const row = byLabel.get(label) ?? { label, hp: 1, atk: 1 };

    row.hp *= ratio(f.HPRatioValue, title);
    row.atk *= ratio(f.ATKRatioValue, title);
    byLabel.set(label, row);
  }
  const buffs = [...byLabel.values()];

  function stat(key: string, scale: number, type: 'hp' | 'atk') {
    const base = curves[key]?.[level - 1];
    const multiplier = buffs.reduce((n, b) => n * b[type], 1);

    if (base === null || base === undefined || !Number.isFinite(base)) {
      return { text: '暂无数据', formula: '该等级缺少曲线' };
    }

    return { text: (base * scale * multiplier).toFixed(1), formula: [Number(base.toFixed(4)), scale, Number(multiplier.toFixed(4))].join(' × ') };
  }

  return { title, level, hp: stat(hp, hpm, 'hp'), atk: stat(atk, atkm, 'atk'), buffs };
}
