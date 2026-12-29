import { createHash, randomUUID } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';

type Card = { name: string; unlocked: boolean; count: number };
export type Snapshot = { account: string; display: string; give: string[]; need: string[] };
const ttl = 30 * 86400;
const hash = (parts: string[]) => createHash('sha256').update(JSON.stringify(parts)).digest('hex');

export function exchangeScope(platform: string, bot: string, guild: string, channel: string, user: string) {
  const key = 'data:miao:tarot:{' + hash([platform, bot, guild, channel]) + '}';
  const actor = hash([key, user]);

  return { key, actor, ticket: key + ':request:' + actor };
}
type Scope = ReturnType<typeof exchangeScope>;
export function exchangeRecord(scope: Scope, uid: string, label: string, cards: Card[]): Snapshot {
  const name = label
    .trim()
    .replace(/[\r\n\t]/g, ' ')
    .slice(0, 18);

  return {
    account: hash([scope.key, uid]),
    display: (name || '群友') + ' · ' + scope.actor.slice(0, 6),
    give: cards.filter(c => c.unlocked && c.count > 1).map(c => c.name),
    need: cards.filter(c => !c.unlocked).map(c => c.name)
  };
}
export function matchCards(self: Snapshot, others: Snapshot[], offer = '') {
  const seen = new Set([self.account]);

  return others
    .flatMap(other => {
      if (seen.has(other.account)) {
        return [];
      }
      seen.add(other.account);
      const give = other.need.filter(name => (offer ? name.includes(offer) : self.give.includes(name)));
      const receive = self.need.filter(name => other.give.includes(name) && !give.includes(name));

      return give.length && receive.length ? [{ display: other.display, give, receive }] : [];
    })
    .sort((a, b) => b.receive.length - a.receive.length || b.give.length - a.give.length);
}
export async function startExchange(scope: Scope) {
  const ticket = randomUUID();

  await getIoRedis().set(scope.ticket, ticket, 'EX', 90);

  return ticket;
}
// 先撤销在途查询，避免慢响应把已撤回的登记写回。每条记录独立过期。
export function leaveExchange({ key, actor, ticket }: Scope) {
  return getIoRedis().eval("redis.call('del',KEYS[2],KEYS[3]);return redis.call('zrem',KEYS[1],ARGV[1])", 3, key, ticket, key + ':' + actor, actor);
}
const saveScript = `
 if redis.call('get',KEYS[2])~=ARGV[1] then return false end
 redis.call('del',KEYS[2])
 local now=tonumber(redis.call('time')[1])
 redis.call('zremrangebyscore',KEYS[1],'-inf',now)
 local expires=now+tonumber(ARGV[4])
 redis.call('set',KEYS[3],ARGV[3],'EX',ARGV[4])
 redis.call('zadd',KEYS[1],expires,ARGV[2])
 redis.call('expire',KEYS[1],ARGV[4])
 return redis.call('zrevrange',KEYS[1],0,-1)
`;

export async function registerExchange(scope: Scope, ticket: string, record: Snapshot) {
  const redis = getIoRedis();
  const { key, actor } = scope;
  const ids = (await redis.eval(saveScript, 3, key, scope.ticket, key + ':' + actor, ticket, actor, JSON.stringify(record), ttl)) as string[] | null;

  if (!ids) {
    return null;
  }
  const peers = ids.filter(id => id !== actor);
  const others: Snapshot[] = [];

  for (let i = 0; i < peers.length; i += 100) {
    const values = await redis.mget(...peers.slice(i, i + 100).map(id => key + ':' + id));

    for (const value of values) {
      if (!value) {
        continue;
      }
      try {
        const row = JSON.parse(value);

        if (
          typeof row?.account === 'string' &&
          typeof row.display === 'string' &&
          [row.give, row.need].every(a => Array.isArray(a) && a.every(v => typeof v === 'string'))
        ) {
          others.push(row);
        }
      } catch {
        /* 忽略单条无效记录 */
      }
    }
  }

  return others;
}
