import { getIoRedis } from '@alemonjs/db';
import { poolRecords, instant } from './poolData';
import { pools, chanceAt } from './expectation';
type Game = 'gs' | 'sr';
type Kind = 'gear' | 'role';
type Result = { name: string; star: number; index: number; target: boolean };
export type Trial = { pity: number; four: number; total: number; guaranteed: boolean; fate: boolean; selected: string; banner: string; history: Result[] };
export function banner(game: Game, kind: Kind, now = Date.now()) {
  const rows = poolRecords(game).filter(x => !x.mix && instant(x.from) <= now && x[kind === 'gear' ? 'weapon5' : 'char5'].length);
  const row = rows.find(x => instant(x.to) >= now) ?? rows[0];

  if (!row) {
    throw Error('pool');
  }

  return {
    game,
    kind,
    key: row.from,
    title: row.version + ' ' + row.half + (instant(row.to) < now ? ' · 历史池' : ''),
    five: kind === 'gear' ? row.weapon5 : row.char5,
    four: kind === 'gear' ? row.weapon4 : row.char4
  };
}
export function simulate(b: ReturnType<typeof banner>, last: Trial | undefined, action: string, name = '', rand = Math.random) {
  const weapon = b.game === 'gs' && b.kind === 'gear';
  const state: Trial = last ? structuredClone(last) : { pity: 0, four: 0, total: 0, guaranteed: false, fate: false, selected: '', banner: b.key, history: [] };

  if (state.banner !== b.key) {
    state.banner = b.key;
    state.fate = false;
    state.selected = '';
  }
  if (action === '定轨' || action === '切换') {
    if (weapon !== (action === '定轨') || !b.five.includes(name)) {
      return '请使用' + (weapon ? '定轨' : '切换') + '，可选 ' + b.five.join('、');
    }
    if (state.selected !== name) {
      state.fate = false;
    }
    state.selected = name;
  } else if (action === '取消定轨' && weapon && !name) {
    state.selected = '';
    state.fate = false;
  } else if (name || !['单抽', '十连', '记录'].includes(action)) {
    return '请核对模拟池类型与参数。';
  }
  const pool = pools[b.game][b.kind];
  const target = state.selected || (weapon ? '' : b.five[0]);
  const draws: Result[] = [];
  const count = action === '十连' ? 10 : action === '单抽' ? 1 : 0;

  for (let i = 0; i < count; i++) {
    const five = rand() < chanceAt(pool, ++state.pity);

    state.four++;
    const low =
      b.game === 'gs'
        ? ['冷刃', '黎明神剑', '黑缨枪', '讨龙英杰谭', '弹弓', '以理服人', '飞天御剑', '魔导绪论']
        : ['锋镝', '离弦', '天倾', '乐圮', '琥珀', '嘉果', '灵钥', '齐颂'];
    let label = low[Math.floor(rand() * low.length)];
    let star = 3;

    if (five) {
      star = 5;
      state.pity = 0;
      const up = weapon ? state.fate || state.guaranteed || rand() < 0.75 : state.guaranteed || rand() < pool.rate;

      label = up ? (weapon && !state.fate ? b.five[Math.floor(rand() * b.five.length)] : target) : '常驻五星';
      state.guaranteed = !up;
      state.fate = weapon && !!target && label !== target;
    } else if (state.four >= 10 || rand() < 0.051) {
      star = 4;
      state.four = 0;
      label = b.four.length ? b.four[Math.floor(rand() * b.four.length)] : '四星物品';
    }
    draws.push({ name: label, star, index: ++state.total, target: label === target });
  }
  state.history = [...state.history, ...draws].slice(-50);

  return { state, draws: count ? draws : state.history.slice(-10), target, b };
}
const save = `if (redis.call('GET',KEYS[1]) or '')~=ARGV[1] then return 0 end
redis.call('SET',KEYS[1],ARGV[2],'EX',7776000)
return 1`;

export async function trialPull(identity: string[], game: Game, kind: Kind, action: string, name?: string) {
  const redis = getIoRedis(),
    key = 'data:alemonjs-miao:trial:' + JSON.stringify([...identity, game, kind]);
  const raw = await redis.get(key);
  const result = simulate(banner(game, kind), raw ? JSON.parse(raw) : undefined, action, name);

  if (typeof result === 'string') {
    return result;
  }
  if (action !== '记录' && !(await redis.eval(save, 1, key, raw ?? '', JSON.stringify(result.state)))) {
    return '模拟存档正在更新，请稍后重试。';
  }

  return result;
}
