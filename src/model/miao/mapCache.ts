import { materialFormat } from './materialFormat.js';
const pending = new Map<string, Promise<Buffer>>();
// 只缓存在当前进程，避免向 Redis 写入大图片。
const maps = new Map<string, { bytes: Buffer; until: number }>();
const cap = 32 * 1024 * 1024;

export function mapEntry(key: string, now = Date.now()) {
  const hit = maps.get(key);

  if (hit && hit.until > now) {
    return hit.bytes;
  }
  maps.delete(key);

  return undefined;
}
export function clearMap(key: string) {
  pending.delete(key);

  return maps.delete(key);
}
export function saveMap(key: string, bytes: Buffer, now = Date.now()) {
  if (!bytes.length || bytes.length > 8 * 1024 * 1024) {
    return;
  }
  maps.delete(key);
  let total = bytes.length;

  for (const [k, item] of maps) {
    if (item.until <= now) {
      maps.delete(k);
    } else {
      total += item.bytes.length;
    }
  }
  for (const [k, item] of maps) {
    if (total <= cap && maps.size < 64) {
      break;
    }
    total -= item.bytes.length;
    maps.delete(k);
  }
  maps.set(key, { bytes, until: now + 6 * 3600000 });
}

async function downloadMap(url: string) {
  const res = await fetch(url, { method: 'get', redirect: 'error', signal: AbortSignal.timeout(15000) });
  const contentType = res.headers.get('content-type') ?? '';

  if (!res.ok || Number(res.headers.get('content-length')) > 8 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif)(;|$)/i.test(contentType)) {
    await res.body?.cancel();
    throw new Error('地图接口未返回有效图片');
  }
  // 返回图片数据
  const reader = res.body?.getReader();

  if (!reader) {
    throw Error('地图为空');
  }
  const pieces: Uint8Array[] = [];
  let size = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }
    size += value.length;
    if (size > 8 * 1024 * 1024) {
      await reader.cancel();
      throw Error('地图过大');
    }
    pieces.push(value);
  }
  const buffer = Buffer.concat(pieces);

  if ('image/' + materialFormat(buffer, false) !== contentType.split(';')[0].trim().toLowerCase()) {
    throw new Error('地图文件头与格式不一致');
  }

  return buffer;
}

export function loadMap(url: string) {
  const existing = pending.get(url);

  if (existing) {
    return existing;
  }
  const job = downloadMap(url)
    .then(bytes => {
      if (pending.get(url) === job) {
        saveMap(url, bytes);
      }

      return bytes;
    })
    .finally(() => {
      if (pending.get(url) === job) {
        pending.delete(url);
      }
    });

  pending.set(url, job);

  return job;
}
