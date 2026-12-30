import { randomBytes } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import type { Scope } from './profileBackup';

type Context = Scope & { name?: string; GuildId?: string; ChannelId?: string; Target?: { BotId?: string } };
function session(e: Context, purpose: string, code: string) {
  if (!e.UserId) {
    throw new Error('缺少操作人');
  }

  return (
    'data:alemonjs-miao:confirm:' +
    JSON.stringify([e.Platform, e.BotId ?? e.Target?.BotId, e.UserId, e.GuildId, e.ChannelId, e.name?.startsWith('private.'), purpose, code])
  );
}
export async function issueConfirmation(e: Context, purpose: string, value: string, bytes = 6) {
  const code = randomBytes(bytes).toString('hex');

  await getIoRedis().setex(session(e, purpose, code), 60, value);

  return code;
}
export async function consumeConfirmation(e: Context, purpose: string, code: string) {
  const result = await getIoRedis().eval("local v=redis.call('get',KEYS[1]); redis.call('del',KEYS[1]); return v", 1, session(e, purpose, code));

  return typeof result === 'string' ? result : null;
}
