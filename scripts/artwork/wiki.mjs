import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
export const channels = {
  gs: { face: 25, weapon: 5, monster: 6, item: 13, artifact: 218 },
  sr: { face: 18, weapon: 19, monster: 23, item: 20, artifact: 30 },
  zzz: { face: 43, buddy: 44, weapon: 45, artifact: 46, item: 47, monster: 65 }
};
export const apps = { gs: 'ys_obc', sr: 'sr_wiki', zzz: 'zzz_wiki' };
const base = 'https://api-takumi-static.mihoyo.com/common/blackboard/ys_obc/v1/';
export const cache = process.env.MIAO_BUILD_CACHE;
export async function mapLimit(rows, fn, limit = 5) {
  let i = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (i < rows.length) await fn(rows[i++]);
    })
  );
}
async function request(url, limit = 8388608) {
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
  if (!res.ok || Number(res.headers.get('content-length')) > limit) throw Error('HTTP ' + res.status);
  let size = 0;
  const chunks = [];
  for await (const buf of res.body) {
    size += buf.length;
    if (size > limit) throw Error('size');
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}
export async function catalog(game, kind) {
  const id = channels[game][kind],
    app = apps[game],
    file = join(cache, app + id + '.json');
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {}
  const rows = JSON.parse(await request(base + 'home/content/list?app_sn=' + app + '&channel_id=' + id)).data.list.find(x => x.id == id).list;
  if (!rows.length) throw Error('empty ' + game + kind);
  await writeFile(file, JSON.stringify(rows));
  return rows;
}
export async function detail(game, id) {
  const file = join(cache, game + '-' + id + '.json');
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {}
  if (game === 'zzz') throw Error('绝区零详情由 Nanoka 提供');
  const url =
    game === 'gs'
      ? 'https://act-api-takumi-static.mihoyo.com/hoyowiki/genshin/wapi/entry_page?app_sn=ys_obc&entry_page_id=' + id + '&lang=zh-cn'
      : base + 'content/info?app_sn=sr_wiki&content_id=' + id;
  const res = JSON.parse(await request(url)).data;
  const page = game !== 'sr' ? res.page : res.content;
  if (!page) throw Error('no detail');
  await writeFile(file, JSON.stringify(page));
  return page;
}
export function source(row, id) {
  return row.icon || JSON.parse(row.ext || '{}')['c_' + id]?.picture?.list?.[0];
}
export const hash = data => createHash('sha256').update(data).digest('hex');
const pending = new Map();
export async function image(url) {
  if (!url || !(url.startsWith('https://static.nanoka.cc/assets/zzz/') || /^https:\/\/[\w.-]+\.(mihoyo|miyoushe)\.com\//.test(url))) return;
  if (pending.has(url)) return pending.get(url);
  const task = (async () => {
    const file = join(cache, hash(url) + '.bin');
    try {
      await readFile(file);
      return file;
    } catch {}
    const buf = await request(url);
    if (
      buf.length < 24 ||
      !['47494638', '89504e47', '52494646', 'ffd8ffe0', 'ffd8ffe1', 'ffd8ffdb', 'ffd8ffee'].includes(buf.subarray(0, 4).toString('hex')) ||
      hash(buf) === 'ae5d4d9be2e3ee89c0fc94a326aaefd8412c55d916bef6f7d28c88ebf771af7b'
    )
      throw Error('invalid');
    await writeFile(file, buf);
    return file;
  })();
  pending.set(url, task);
  return task;
}
