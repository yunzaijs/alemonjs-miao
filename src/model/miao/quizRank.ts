import { createHash } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';

export const periods = ['日', '周', '月', '年'];
const day = 86400000;

export function quizPeriods(now = Date.now()) {
  const d = new Date(now + 8 * 3600000);
  const y = d.getUTCFullYear(),
    m = d.getUTCMonth(),
    n = d.getUTCDate(),
    w = n - ((d.getUTCDay() + 6) % 7);

  return [
    [m, n, n + 1],
    [m, w, w + 7],
    [m, 1, 1],
    [0, 1, 1]
  ].map(([month, start, end], i) => {
    const from = Date.UTC(y, month, start);
    const until = i === 3 ? Date.UTC(y + 1, 0, 1) : Date.UTC(y, month + Number(i === 2), end);
    const date = (t: number) => new Date(t).toISOString().slice(0, 10);

    return { period: periods[i], date: date(from), range: date(from) + (i ? ' 至 ' + date(until - day) : ''), expires: until / 1000 - 8 * 3600 };
  });
}
const player = (key: string, user: string) => createHash('sha256')
    .update(JSON.stringify([key, user]))
    .digest('hex');
const board = (key: string, p: ReturnType<typeof quizPeriods>[number]) => key + ':rank:' + p.period + p.date;
const settle = `
if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
for i=2,#KEYS do
 redis.call('ZINCRBY',KEYS[i],ARGV[3],ARGV[2])
 redis.call('EXPIREAT',KEYS[i],ARGV[i+2])
end
return redis.call('DEL',KEYS[1])`;

export async function finishQuiz(key: string, raw: string, user: string, points: number) {
  const times = points ? quizPeriods() : [];
  const keys = [key, ...times.map(t => board(key, t))];

  return Number(await getIoRedis().eval(settle, keys.length, ...keys, raw, player(key, user), points, ...times.map(t => t.expires)));
}
const read = `
local k=KEYS[1]
local list=redis.call('ZREVRANGE',k,0,9,'WITHSCORES')
local score=redis.call('ZSCORE',k,ARGV[1])
local rank=0
if score then rank=1+redis.call('ZCOUNT',k,'('..score,'+inf') end
return {redis.call('ZCARD',k),score or '0',rank,list}`;

export async function quizRank(key: string, user: string, period: string) {
  const times = quizPeriods();
  const p = times.find(t => t.period === period) ?? times[1];
  const me = player(key, user);
  const [count, score, rank, list] = (await getIoRedis().eval(read, 1, board(key, p), me)) as [number, string, number, string[]];
  let place = 0;
  const rows = Array.from({ length: list.length / 2 }, (_, i) => {
    const id = list[i * 2],
      value = list[i * 2 + 1];

    if (value !== list[i * 2 - 1]) {
      place = i + 1;
    }

    return { place, mine: id === me, label: '答题者 ' + id.slice(0, 6).toUpperCase(), points: Number(value) };
  });

  return { ...p, count, score: Number(score), rank, rows };
}
export type QuizRankData = Awaited<ReturnType<typeof quizRank>>;
