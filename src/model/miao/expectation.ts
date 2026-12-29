// 本地估算。五星曲线与 genshin/model/gachaLog.js 一致，原神定轨按两把平分 UP 概率建模。
const role = { base: 0.006, soft: 74, step: 0.06, hard: 90 };

export const pools = {
  gs: { role: { ...role, rate: 0.55, name: '角色' }, gear: { base: 0.007, soft: 63, step: 0.07, hard: 80, rate: 0.375, name: '定轨武器' } },
  sr: { role: { ...role, rate: 0.5, name: '角色' }, gear: { base: 0.008, soft: 66, step: 0.07, hard: 80, rate: 0.75, name: '光锥' } }
};

type Pool = typeof pools.gs.role;
export function chanceAt(pool: Pool, n: number) {
  return n >= pool.hard ? 1 : Math.min(1, pool.base + pool.step * Math.max(0, n - pool.soft + 1));
}
function five(pool: Pool, pity: number) {
  const mass = Array<number>(pool.hard - pity + 1).fill(0);
  let left = 1;

  for (let i = 1; i < mass.length; i++) {
    const n = i + pity;
    const hit = chanceAt(pool, n);

    mass[i] = left * hit;
    left -= mass[i];
  }

  return mass;
}
function combine(a: number[], b: number[]) {
  const out = Array<number>(a.length + b.length - 1).fill(0);

  a.forEach((p, i) => {
    if (p) {
      b.forEach((q, j) => {
        out[i + j] += p * q;
      });
    }
  });

  return out;
}
function target(pool: Pool, pity: number, guaranteed: boolean) {
  const first = five(pool, pity);

  if (guaranteed) {
    return first;
  }

  return combine(first, five(pool, 0)).map((p, i) => p * (1 - pool.rate) + (first[i] ?? 0) * pool.rate);
}
export function expectation(text: string) {
  const game = text.includes('星铁') ? 'sr' : 'gs';
  const copies = Number(text.match(/([0-6])命精[1-5]/)?.[1] ?? -1) + 1;
  const gear = /武器|光锥|精[1-5]/.test(text);
  const pool = pools[game][gear ? 'gear' : 'role'];
  const prefix = game === 'sr' ? '星铁' : '原神';
  const cmd = '/' + prefix + (gear ? (game === 'sr' ? '光锥' : '武器') : '抽卡') + '期望';
  const match = text.match(/期望(?:\s+(\d{1,4})抽?)?(?:\s+已垫(\d{1,3})抽?)?(?:\s+(大保底|必出))?$/);
  const budget = Number(match?.[1] ?? 180),
    pity = Number(match?.[2] ?? 0),
    guaranteed = !!match?.[3];

  if (!match || budget < 1 || pity >= pool.hard) {
    return '用法 ' + cmd + ' 180 已垫30 必出\n可用抽数 1–9999，已垫 0–' + (pool.hard - 1) + '，只有下个五星确定为目标时才加「必出」。';
  }
  const next = target(pool, 0, false);
  let mass = target(pool, pity, guaranteed);

  if (copies) {
    const character = target(pools.gs.role, 0, false);

    for (let i = 0; i < copies; i++) {
      mass = combine(mass, character);
    }
  }
  const rows: { title: string; mean: number; median: number; safe: number; chance: number; limit: number }[] = [];

  for (let i = 0; i < (gear ? 5 : 7); i++) {
    if (i) {
      mass = combine(mass, next);
    }
    let mean = 0,
      cumulative = 0,
      chance = 0,
      median = 0,
      safe = 0;

    mass.forEach((prob, n) => {
      mean += prob * n;
      cumulative += prob;
      if (n <= budget) {
        chance = cumulative;
      }
      if (!median && cumulative >= 0.5) {
        median = n;
      }
      if (!safe && cumulative >= 0.9) {
        safe = n;
      }
    });
    const title = gear ? (game === 'sr' ? '叠影' : '精炼') + (i + 1) : i + (game === 'sr' ? ' 星魂' : ' 命');

    rows.push({ title, mean, median, safe, chance: budget >= mass.length - 1 ? 1 : Math.min(1 - Number.EPSILON, chance), limit: mass.length - 1 });
  }
  const index = Number(text.match(/([0-6])命期望/)?.[1] ?? 0) || Number(text.match(/精([1-5])期望/)?.[1] ?? 1) - 1;

  return { game, copies, cmd, budget, pity, guaranteed, pool, rows, index, gear } as const;
}
export type Estimate = Exclude<ReturnType<typeof expectation>, string>;
export function percent(p: number) {
  if (p > 0 && p < 0.0001) {
    return '<0.01%';
  }
  if (p >= 0.99995 && p < 1) {
    return '>99.99%';
  }

  return (p * 100).toFixed(2) + '%';
}
