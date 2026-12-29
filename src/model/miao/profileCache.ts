import type { ProfileData } from './enka';
import { profileSource } from './profileSource';

type Reader = (uid: string, source: string, signal: AbortSignal) => Promise<ProfileData | null>;
export interface ProfilePolicy {
  view?: boolean;
  refresh?: boolean;
  onCooldown?: (seconds: number) => void;
  localOnly?: boolean;
  owner?: string;
}
type Entry = { owner?: string; data: ProfileData; until: number; retryAt: number; discard: number };
const entries = new Map<string, Entry>();
const health = new Map<string, { failures: number; until: number }>();

type Activity = { name: string; state: string; ok?: number; until: number };
const activity = new Map<string, Activity>();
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
    const provider = source === profileSource(game)?.base ? '自定义' : main ? (game === 'gs' ? 'Enka.Network' : 'Mihomo') : '镜像';
    const name = (game === 'gs' ? '原神' : '星铁') + ' · ' + provider;
    const update = (state: string, until = 0, success = false) => activity.set(name, { name, state, until, ok: success ? Date.now() : activity.get(name)?.ok });
    const signal = main ? deadline : AbortSignal.any([deadline, AbortSignal.timeout(4500)]);
    let data: ProfileData | null;

    try {
      data = await read(uid, source, signal);
    } catch (error) {
      if (error instanceof Error && error.message === 'unavailable-role') {
        update('角色不可用');
        entries.delete(key);
        if (main) {
          return null;
        }
        continue;
      }
      const failures = (health.get(service)?.failures ?? 0) + 1;

      const until = failures >= 3 ? Date.now() + 30000 : 0;

      health.set(service, { failures, until });
      update(signal.aborted ? '连接超时' : error instanceof Error && error.message === 'source-outage' ? '限频或服务异常' : '读取失败', until);
      continue;
    }
    if (!data) {
      update('无有效响应');
      if (main) {
        entries.delete(key);
      }
      continue;
    }
    health.delete(service);
    update(data.avatars.length ? '正常' : '展示为空', 0, true);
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
    const retryAt = now + (Number.isFinite(data.ttl) && Number(data.ttl) > 0 ? Number(data.ttl) * 1000 : 0);

    entries.set(key, { data, until: Math.max(now + ttl * 1000, retryAt), retryAt, discard: Math.max(now + 30 * 60000, retryAt) });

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

  if (policy.localOnly) {
    return fresh && policy.owner && fresh.owner === policy.owner ? structuredClone({ ...fresh.data, cached: true, stale: fresh.until <= now }) : null;
  }
  if (policy.refresh && fresh && fresh.retryAt > now) {
    policy.onCooldown?.(Math.ceil((fresh.retryAt - now) / 1000));

    return null;
  }
  if (!policy.refresh && fresh && fresh.until > now && (policy.view || Number(fresh.data.ttl) > 0)) {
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

  if (!policy.refresh && policy.owner && saved?.owner === policy.owner && saved.discard > Date.now()) {
    return structuredClone({ ...saved.data, stale: true });
  }

  return null;
}

// 清理仅限当前用户私聊产生的降级快照。备份、排行和历史装备快照使用独立存储。
export function clearOwnedPanels(owner: string) {
  let count = 0;

  for (const [key, entry] of entries) {
    if (entry.owner === owner) {
      entries.delete(key);
      count++;
    }
  }

  return count;
}
export function panelDiagnostics(now = Date.now()) {
  return [...activity.values()].map(s => {
    const time = s.ok ? new Date(s.ok + 28800000).toISOString().slice(5, 16).replace('T', ' ') : '暂无';
    const wait = s.until > now ? '，冷却 ' + Math.ceil((s.until - now) / 1000) + ' 秒' : '';

    return s.name + ' · ' + s.state + wait + '\n最近成功 ' + time;
  });
}
