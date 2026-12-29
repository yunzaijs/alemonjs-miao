import { createHash, randomUUID } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { cfgKey, readRankConfig } from './profileRank';

export const valid = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
export type Scope = {
  Platform?: string;
  BotId?: string;
  GuildId?: string;
  UserId?: string;
  SpaceId?: string;
  IsPrivate?: boolean;
  Target?: { BotId?: string; scope?: string; targetId?: string };
};
type Item = { suffix: string; values: number[]; detail: string; label: string; at: number };
export type Standing = Item & { rank: number; mine: boolean };
export type GroupBoard<M> = { mode: M; start: number; end: number; rows: Standing[]; total: number; mine?: Standing };
const hash = (...fields: string[]) => createHash('sha256').update(JSON.stringify(fields)).digest('hex');

export function rankRoom(e: Scope) {
  if (e.IsPrivate || e.Target?.scope === 'private') {
    return;
  }

  return e.GuildId ?? (e.Target?.scope === 'group' ? e.Target.targetId : undefined) ?? (e.SpaceId?.startsWith('GROUP:') ? e.SpaceId.slice(6) : undefined);
}
function group(e: Scope, game: string) {
  const room = rankRoom(e);
  const bot = e.Target?.BotId ?? e.BotId;

  if (e.Platform && bot && room && (!e.BotId || e.BotId === bot)) {
    return 'data:alemonjs-miao:' + game + ':' + hash(e.Platform, bot, room);
  }
}
export async function resetBoard(e: Scope, game: string, modes: object) {
  const scope = group(e, game);

  if (!scope) {
    return 0;
  }
  const keys = Object.keys(modes).map(m => scope + ':' + m);
  const out = await getIoRedis()
    .multi()
    .set(scope + ':generation', randomUUID(), 'EX', 90)
    .del(...keys)
    .exec();

  return Number(out?.[1]?.[1] ?? 0);
}
// 一次写入同时更新账号归属、提交者与有效期。退出时也使尚未完成的查询失效。
const edit = `
local k,actor=KEYS[1],ARGV[1]
local old=redis.call('HGET',k,actor)
if ARGV[2]=='exit' then
 redis.call('DEL',KEYS[2])
 if not old then return 'absent' end
 redis.call('HDEL',k,actor,cjson.decode(old).owner)
 return 'removed'
end
if redis.call('GET',KEYS[2])~=ARGV[2] or (redis.call('GET',KEYS[3]) or '')~=ARGV[3] then return 'cancelled' end
redis.call('DEL',KEYS[2])
local config=redis.call('GET',KEYS[4])
if config and cjson.decode(config).status~=0 then return 'disabled' end
local finish=tonumber(ARGV[4])
local now=tonumber(redis.call('TIME')[1])
if finish>0 and (finish<=now or tonumber(ARGV[5])>now) then return 'expired' end
local previous=redis.call('HGET',k,'end')
if previous and (tonumber(previous)~=finish or redis.call('HGET',k,'start')~=ARGV[5]) then
 if tonumber(previous)>now then return 'conflict' end
 redis.call('DEL',k)
 old=nil
end
local owner=ARGV[6]
local other=redis.call('HGET',k,owner)
if other and other~=actor then return 'taken' end
if old then redis.call('HDEL',k,cjson.decode(old).owner) end
redis.call('HSET',k,actor,ARGV[7],owner,actor,'start',ARGV[5],'end',ARGV[4])
if finish>0 then redis.call('EXPIREAT',k,finish) else redis.call('EXPIRE',k,7776000) end
return 'ok'`;
const errors: Record<string, string> = {
  absent: '本群没有你提交的该项成绩。',
  removed: '已撤回你在本群的该项成绩。',
  taken: '该 UID 在本群此项已由其他用户提交。',
  expired: '该期已结束，请重新查询。',
  conflict: '赛期与当前榜单不同，未合并成绩。',
  disabled: '本群排名已关闭。',
  cancelled: '提交已取消或已被新的操作替代。'
};

function compare(a: Item, b: Item) {
  for (let i = 0; i < a.values.length; i++) {
    const diff = b.values[i] - a.values[i];

    if (diff) {
      return diff;
    }
  }

  return 0;
}
type Entry<M> = { mode: M; uid: string; start: number; end: number };
export async function runBoard<M extends string, D extends Entry<M>>(
  e: Scope,
  mode: M,
  action: string,
  read: (id: string, mode: M) => Promise<D | undefined>,
  points: (data: D) => Pick<Item, 'values' | 'label' | 'detail'> | undefined,
  game: 'gs' | 'zzz'
): Promise<GroupBoard<M> | string> {
  const scope = group(e, game);

  const room = rankRoom(e);

  if (!scope || !room || !e.UserId) {
    return '仅支持身份信息完整的群或频道。';
  }
  const redis = getIoRedis();
  const key = scope + ':' + mode;
  const actor = 'a:' + hash(scope, e.UserId);
  const keys = [key, key + ':pending:' + actor, scope + ':generation', cfgKey(room)];

  if (action === '退出排名') {
    const out = String(await redis.eval(edit, 4, ...keys, actor, 'exit'));

    return errors[out];
  }
  const cfg = await readRankConfig(room);

  if (!cfg || cfg.status !== 0) {
    return errors.disabled;
  }
  if (action === '提交排名') {
    const token = randomUUID();
    const generation = (await redis.get(keys[2])) ?? '';

    await redis.set(keys[1], token, 'EX', 60);
    const d = await read(e.UserId, mode);

    if (!d || d.mode !== mode || !/^\d{6,12}$/.test(d.uid) || !valid(d.start) || !valid(d.end) || (game === 'zzz' && !mode.startsWith('tower') && !d.end)) {
      return game === 'gs' ? '未取得完整探索统计，请私聊登录并确认主 UID。' : '未取得已登录角色的有效本期战绩。请核对私聊登录、当前 UID 和挑战进度。';
    }
    const score = points(d);

    if (!score) {
      return '没有可提交的有效成绩。';
    }
    const owner = 'u:' + hash(scope, d.uid);
    const record = { ...score, owner, suffix: d.uid.slice(-4), at: Date.now() };
    const out = String(await redis.eval(edit, 4, ...keys, actor, token, generation, d.end, d.start, owner, JSON.stringify(record)));

    if (out !== 'ok') {
      return errors[out] ?? '提交失败。';
    }
  }
  const fields = await redis.hgetall(key);
  const sorted = Object.entries(fields)
    .filter(([id]) => id.startsWith('a:'))
    .map(([id, x]) => {
      const { suffix, values, at, label, detail } = JSON.parse(x) as Item;

      return { suffix, values, at, label, detail, mine: id === actor, rank: 0 };
    })
    .sort((a, b) => compare(a, b) || a.at - b.at);

  sorted.forEach((x, i) => {
    x.rank = i && compare(x, sorted[i - 1]) === 0 ? sorted[i - 1].rank : i + 1;
  });

  return {
    mode,
    start: Number(fields.start || 0),
    end: Number(fields.end || 0),
    rows: sorted.slice(0, cfg.number),
    total: sorted.length,
    mine: sorted.find(x => x.mine)
  };
}
