import type { ProfileData } from './enka';
import { profileSource } from './profileSource';

type Reader = (uid: string, source: string, signal: AbortSignal) => Promise<ProfileData | null>;
export interface ProfilePolicy {
  view?: boolean;
  refresh?: boolean;
  onCooldown?: (seconds: number) => void;
  localOnly?: boolean;
  onHistory?: (status: 'expired' | 'missing' | 'available') => void;
  owner?: string;
}
type Entry = { data: ProfileData; until: number; retryAt: number; discard: number };
const entries = new Map<string, Entry>();

// 私聊记录只引用本人看过的版本，公开查询刷新或其他用户清理时不会替换它。
type Query = Promise<ProfileData | null>;
type Recent = { key: string; entry: Entry } | { key: string; entry?: undefined; discard: number; state: 'expired' | 'cleared'; blocked?: WeakSet<Query> };
const recent = new Map<string, Recent>();
// 同一用户只允许最新一次未被清理的请求写回；不同用户仍共享公开请求。
const active = new Map<string, { key: string; task: Query }>();

function saveRecent(owner: string, record: Recent) {
  recent.delete(owner);
  if (recent.size >= 256) {
    recent.delete(recent.keys().next().value!);
  }
  recent.set(owner, record);
}

function invalidate(key: string) {
  entries.delete(key);
  for (const [owner, record] of recent) {
    if (record.key === key) {
      recent.delete(owner);
    }
  }
}
function remember(owner: string | undefined, key: string, entry: Entry) {
  if (!owner) {
    return;
  }
  saveRecent(owner, { key, entry });
}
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
        invalidate(key);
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
        invalidate(key);
      }
      continue;
    }
    health.delete(service);
    update(data.avatars.length ? '正常' : '展示为空', 0, true);
    if (!data.avatars.length) {
      invalidate(key);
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
  // 过期后立即释放面板内容，仅保留五分钟状态，供本人查询。
  for (const [owner, record] of recent) {
    if (record.entry && record.entry.discard <= now) {
      recent.set(owner, { key: record.key, state: 'expired', discard: record.entry.discard + 300000 });
      if (record.entry.discard + 300000 <= now) {
        recent.delete(owner);
      }
    } else if (!record.entry && record.discard <= now) {
      recent.delete(owner);
    }
  }
  const previous = policy.owner ? recent.get(policy.owner) : undefined;
  const history = previous?.key === key ? previous : undefined;
  const saved = history?.entry;

  policy.onHistory?.(saved ? 'available' : history && !history.entry && history.state === 'expired' ? 'expired' : 'missing');
  const fresh = entries.get(key);

  if (policy.localOnly) {
    return saved ? structuredClone({ ...saved.data, cached: true, stale: saved.until <= now }) : null;
  }
  if (policy.refresh && fresh && fresh.retryAt > now) {
    policy.onCooldown?.(Math.ceil((fresh.retryAt - now) / 1000));

    return null;
  }
  // 本人清理后跳过共享命中一次，保留其他人的缓存和数据源冷却。
  const cleared = history && !history.entry && history.state === 'cleared';

  if (!cleared && !policy.refresh && fresh && fresh.until > now && (policy.view || Number(fresh.data.ttl) > 0)) {
    remember(policy.owner, key, fresh);

    return structuredClone({ ...fresh.data, cached: true });
  }
  let task = pending.get(key);

  if (!task || (cleared && history.blocked?.has(task))) {
    // 清理后首次查询排在旧请求之后，防止两次数据源响应乱序覆盖。
    const run = () => query(key, uid, game, sources, read);

    task = (task ? task.then(run, run) : run()).finally(() => {
      if (pending.get(key) === task) {
        pending.delete(key);
      }
    });
    pending.set(key, task);
  }
  const owner = policy.owner;
  const request = { key, task };

  if (owner) {
    active.set(owner, request);
  }
  let data: ProfileData | null;
  let canWrite = false;

  try {
    data = await task;
  } finally {
    if (owner && active.get(owner) === request) {
      active.delete(owner);
      canWrite = true;
    }
  }
  if (data) {
    const item = entries.get(key);

    if (canWrite && item && item.data === data) {
      remember(policy.owner, key, item);
    }

    return structuredClone(data);
  }
  if (saved && policy.owner && recent.get(policy.owner)?.entry !== saved) {
    policy.onHistory?.('missing');
  }
  // 只有本人私聊列表可降级。排名、快照、详情和计算调用只接收有效数据。

  if (!policy.refresh && policy.owner && saved && recent.get(policy.owner)?.entry === saved && saved.discard > Date.now()) {
    return structuredClone({ ...saved.data, stale: true });
  }

  return null;
}

// 清理仅限当前用户私聊产生的降级快照。备份、排行和历史装备快照使用独立存储。
export function clearOwnedPanels(owner: string) {
  const record = recent.get(owner);
  const running = active.get(owner);

  active.delete(owner);
  if (!record?.entry && !running) {
    return 0;
  }
  const key = running?.key ?? record!.key;
  const task = pending.get(key);

  saveRecent(owner, {
    key,
    state: 'cleared',
    discard: Math.max(Date.now() + 1800000, record?.entry?.discard ?? 0),
    blocked: task ? new WeakSet([task]) : undefined
  });

  return 1;
}
export function panelDiagnostics(now = Date.now()) {
  return [...activity.values()].map(s => {
    const time = s.ok ? new Date(s.ok + 28800000).toISOString().slice(5, 16).replace('T', ' ') : '暂无';
    const wait = s.until > now ? '，冷却 ' + Math.ceil((s.until - now) / 1000) + ' 秒' : '';

    return s.name + ' · ' + s.state + wait + '\n最近成功 ' + time;
  });
}
