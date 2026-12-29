import type { ProfileData } from './enka';
import { profileSource } from './profileSource';

type Reader = (uid: string, source: string, signal: AbortSignal) => Promise<ProfileData | null>;
export interface ProfilePolicy {
  view?: boolean;
  owner?: string;
}
type Entry = { owner?: string; data: ProfileData; until: number; discard: number };
const entries = new Map<string, Entry>();
const health = new Map<string, { failures: number; until: number }>();
const pending = new Map<string, Promise<ProfileData | null>>();

export async function requestProfile(url: string, signal: AbortSignal) {
  const res = await fetch(url, { headers: { 'User-Agent': 'alemonjs-miao/1.0' }, signal });

  if ([401, 403, 404, 410].includes(res.status)) {
    throw new Error('unavailable-role');
  }
  if (res.status === 429 || res.status >= 500) {
    throw new Error('source-outage');
  }

  return res.ok ? res.json() : null;
}

async function query(key: string, uid: string, game: 'gs' | 'sr', sources: string[], read: Reader) {
  const deadline = AbortSignal.timeout(15000);

  for (const source of sources) {
    if (deadline.aborted) {
      break;
    }
    const service = game + ':' + source;
    const previous = health.get(service);

    if (previous && previous.until > Date.now()) {
      continue;
    }
    const main = source === sources.at(-1);
    const signal = main ? deadline : AbortSignal.any([deadline, AbortSignal.timeout(4500)]);
    let data: ProfileData | null;

    try {
      data = await read(uid, source, signal);
    } catch (error) {
      if (error instanceof Error && error.message === 'unavailable-role') {
        entries.delete(key);
        if (main) {
          return null;
        }
        continue;
      }
      const failures = (health.get(service)?.failures ?? 0) + 1;

      health.set(service, { failures, until: failures >= 3 ? Date.now() + 30000 : 0 });
      continue;
    }
    if (!data) {
      if (main) {
        entries.delete(key);
      }
      continue;
    }
    health.delete(service);
    if (!data.avatars.length) {
      entries.delete(key);
      if (main) {
        return data;
      }
      continue;
    }
    const configured = profileSource(game);

    data.servName = source === configured?.base ? configured.name : main ? (game === 'sr' ? 'Mihomo' : 'Enka.Network') : 'MicroGG';
    const now = Date.now();
    const ttl = Number.isFinite(data.ttl) && Number(data.ttl) > 0 ? Math.min(300, Number(data.ttl)) : 60;

    entries.delete(key);
    if (entries.size >= 256) {
      entries.delete(entries.keys().next().value!);
    }
    entries.set(key, { data, until: now + ttl * 1000, discard: now + 30 * 60000 });

    return data;
  }

  return null;
}

export async function loadPublic(
  uid: string,
  game: 'gs' | 'sr',
  custom: string | undefined,
  mirror: string | undefined,
  main: string,
  read: Reader,
  policy: ProfilePolicy
) {
  if (!/^\d{9,10}$/.test(uid)) {
    return null;
  }
  const sources = [...new Set([custom, mirror].filter((base): base is string => !!base && base !== main)), main];
  const key = JSON.stringify([game, uid, sources]);
  const now = Date.now();

  for (const [id, item] of entries) {
    if (item.discard <= now) {
      entries.delete(id);
    }
  }
  const fresh = entries.get(key);

  if (fresh && fresh.until > now && (policy.view || Number(fresh.data.ttl) > 0)) {
    return structuredClone({ ...fresh.data, cached: true });
  }
  let task = pending.get(key);

  if (!task) {
    task = query(key, uid, game, sources, read).finally(() => pending.delete(key));
    pending.set(key, task);
  }
  const data = await task;

  if (data) {
    const item = entries.get(key);

    if (item && policy.owner) {
      item.owner = policy.owner;
    }

    return structuredClone(data);
  }
  // 只有本人私聊列表可降级。排名、快照、详情和计算调用只接收有效数据。
  const saved = entries.get(key);

  if (policy.owner && saved?.owner === policy.owner && saved.discard > Date.now()) {
    return structuredClone({ ...saved.data, stale: true });
  }

  return null;
}
