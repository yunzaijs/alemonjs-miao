import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

export type Entry = { id: number; name: string; tags: string[]; effects?: string[]; icon: string };
export type Channel = 21 | 25 | 18 | 6 | 68 | 252 | 31 | 218 | 5 | 19 | 30 | 45 | 46 | 47 | 65 | 23;
const root = () => process.env.MIAO_WIKI_DIR ?? join(process.cwd(), 'data', 'alemonjs-miao', 'wiki');
const endpoint = 'https://api-takumi-static.mihoyo.com/common/blackboard/ys_obc/v1/';
const pending = new Map<string, Promise<unknown>>();

export async function cached<T>(key: string, ttl: number, loader: () => Promise<T>, local = false): Promise<T | null> {
  const file = join(root(), key + '.json');
  const old = await readFile(file, 'utf8')
    .then(s => JSON.parse(s) as { time: number; value: T })
    .catch(() => null);

  if (local || (old && Date.now() - old.time < ttl)) {
    return old?.value ?? null;
  }
  if (!pending.has(file)) {
    const task = loader()
      .then(async value => {
        const tmp = file + '.' + randomUUID();

        await mkdir(root(), { recursive: true })
          .then(() => writeFile(tmp, JSON.stringify({ time: Date.now(), value })))
          .then(() => rename(tmp, file))
          .catch(() => undefined);

        return value;
      })
      .catch(err => {
        if (old) {
          return old.value;
        }
        throw err;
      })
      .finally(() => pending.delete(file));

    pending.set(file, task);
  }

  return pending.get(file) as Promise<T>;
}
export async function request(channel: Channel, id?: number) {
  const app = [45, 46, 47, 65].includes(channel)
    ? 'zzz_wiki'
    : channel === 23 || channel === 30 || channel === 31 || channel === 19 || channel === 18
      ? 'sr_wiki'
      : 'ys_obc';
  const path = id ? 'content/info?app_sn=' + app + '&content_id=' + id : 'home/content/list?app_sn=' + app + '&channel_id=' + channel;
  const res = await fetch(endpoint + path, { signal: AbortSignal.timeout(9000), redirect: 'error' });

  if (!res.ok) {
    throw Error('百科请求失败 ' + res.status);
  }
  const result = await res.json();

  if (result.retcode !== 0 || !result.data) {
    throw Error('百科暂无此词条');
  }

  return result.data;
}
export async function catalog(channel: Channel) {
  const rows = await cached((channel === 218 ? 'sets-' : 'list-') + channel, 86400000, async () => {
    const list = (await request(channel)).list.find((x: { id: number }) => Number(x.id) === channel)?.list;

    if (!Array.isArray(list) || !list.length) {
      throw Error('百科目录暂不可用');
    }
    const result: Entry[] = [];

    for (const item of list) {
      if (!Number.isSafeInteger(+item.content_id) || !item.title) {
        continue;
      }
      let tags: string[] = [];
      let effects: string[] | undefined;

      try {
        const detail = JSON.parse(item.ext)['c_' + channel];

        if (channel === 218 && Array.isArray(detail.table?.list)) {
          effects = detail.table.list.map((x: { key: string; value: string }) => plainText(x.key + ' ' + x.value));
        }
        const parsed = JSON.parse(detail.filter.text);

        if (Array.isArray(parsed)) {
          tags = parsed.filter((t: unknown) => typeof t === 'string').map(t => t.split('/').pop() ?? '');
        }
      } catch {
        /* 部分条目没有筛选标签 */
      }
      result.push({ id: +item.content_id, name: item.title, tags, effects, icon: item.icon ?? '' });
    }
    if (!result.length) {
      throw Error('百科目录格式变化');
    }

    return result;
  });

  return rows ?? [];
}
export function plainText(html: string) {
  const entities: Record<string, string> = { nbsp: ' ', quot: '"', amp: '&', lt: '<', gt: '>', apos: "'" };

  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\b[^>]*>|<\/(?:p|div|li|tr|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(\w+|#\d+|#x[\da-f]+);/gi, (_, s: string) => {
      if (s.startsWith('#')) {
        const code = Number(s.slice(1).replace(/^x/i, '0x'));

        return code <= 0x10ffff ? String.fromCodePoint(code) : '';
      }

      return entities[s] ?? '';
    })
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n[\s\n]*/g, '\n')
    .trim();
}
export async function modernPage(id: number) {
  const res = await fetch('https://act-api-takumi-static.mihoyo.com/hoyowiki/genshin/wapi/entry_page?app_sn=ys_obc&entry_page_id=' + id + '&lang=zh-cn', {
    signal: AbortSignal.timeout(9000),
    redirect: 'error'
  });

  if (!res.ok) {
    throw Error('百科条目不可用');
  }

  return (await res.json()).data?.page;
}
async function modernEntry(id: number) {
  const page = await modernPage(id);
  const lines: string[] = [];

  for (const mod of page?.modules ?? []) {
    for (const c of mod.components ?? []) {
      const data = JSON.parse(c.data ?? '{}');
      const attrs = [data.materials, ...(Array.isArray(data.attr) ? data.attr : [])].filter(Boolean);

      if (data.name) {
        lines.push(data.name);
      }
      for (const attr of attrs) {
        const value = [attr.value]
          .flat()
          .filter(v => typeof v === 'string')
          .join('、');

        if (value) {
          lines.push((attr.key ?? '') + ' ' + value);
        }
      }
      if (data.rich_text) {
        lines.push(mod.name ?? '', data.rich_text);
      }
    }
  }
  const text = plainText(lines.join('\n'));

  if (!text) {
    throw Error('暂无正文');
  }

  return text;
}
type Drop = { name: string; icon: string };
type Monster = { fields: [string, string][]; drops: Drop[]; story: string };
export function monsterInfo(html: string): Monster | null {
  const fields: [string, string][] = [];
  const drops: Drop[] = [];
  let story = '';

  for (const match of html.matchAll(/data-data="([^"]+)"/g)) {
    try {
      for (const block of JSON.parse(decodeURIComponent(match[1]))) {
        const data = block.data;

        if (block.tmplKey !== 'monster') {
          continue;
        }
        for (const f of data.fields ?? []) {
          if (f.name && typeof f.value === 'string') {
            fields.push([String(f.name), plainText(f.value)]);
          }
        }
        for (const x of data.material ?? []) {
          if (x.name) {
            drops.push({ name: String(x.name), icon: typeof x.icon === 'string' ? x.icon : '' });
          }
        }
        if (typeof data.backgroundStory === 'string') {
          story = plainText(data.backgroundStory);
        }
      }
    } catch {
      continue;
    }
  }

  return fields.length || drops.length ? { fields, drops, story } : null;
}
export function enemy(id: number) {
  return cached('enemy-' + id, 7 * 86400000, async () => {
    const { content } = await request(6, id);
    const html = (content.contents ?? []).map((x: { text: string }) => x.text).join('\n');

    return { info: monsterInfo(html), text: plainText(html) };
  });
}
export function article(channel: Channel, id: number, local = false) {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw Error('无效编号');
  }

  return cached(
    'entry-' + channel + '-' + id,
    7 * 86400000,
    async () => {
      if (channel !== 31 && id >= 500000) {
        return modernEntry(id);
      }
      const { content } = await request(channel, id);
      const parts = (content.contents ?? []).map((x: { text: string }) => x.text).filter(Boolean);
      const text = plainText([parts.join('\n'), content.content, content.summary].find(Boolean) ?? '');

      if (!text) {
        throw Error('暂无正文');
      }

      return text;
    },
    local
  );
}
export function syncBooks(channel: 31 | 68) {
  return syncEntries(channel, (id, local) => article(channel, id, local));
}
export async function syncEntries(channel: Channel, read: (id: number, local: boolean) => Promise<unknown>) {
  const rows = await catalog(channel);
  let ok = 0;
  const queue = rows.slice();

  async function run() {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const exists = await read(item.id, true);

      try {
        if (await read(item.id, false)) {
          ok++;
        }
      } catch {
        console.warn('未收录', item.id, item.name);
      }
      if (!exists) {
        await new Promise(resolve => setTimeout(resolve, 250));
      }
    }
  }
  await Promise.all([run(), run()]);

  return { channel, ok, total: rows.length };
}

export type Piece = { slot: string; name: string; icon: string };
export function pieces(id: number, sr = false) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw Error('无效编号');
  }

  return cached((sr ? 'sr-pieces-' : 'pieces-') + id, 7 * 86400000, async () => {
    const list: Piece[] = [];

    if (!sr && id >= 500000) {
      const page = await modernPage(id);

      for (const mod of page?.modules ?? []) {
        for (const c of mod.components ?? []) {
          if (c.component_id !== 'artifact_list_v2') {
            continue;
          }
          const data = JSON.parse(c.data);

          list.push({ slot: data.name.key.replace(/[：:]/g, '').trim(), name: plainText(data.name.value[0]), icon: data.icon_url });
        }
      }
    } else {
      const { content } = await request(sr ? 30 : 218, id);

      for (const tab of content.contents ?? []) {
        for (const match of tab.text.matchAll(/data-data="([^"]+)"/g)) {
          for (const b of JSON.parse(decodeURIComponent(match[1]))) {
            if (b.partKey !== (sr ? 'main' : 'newMain') || !b.data.content?.[0]?.name) {
              continue;
            }
            list.push({ slot: b.data.content[0].name, name: sr ? b.data.content[0].value : b.data.title, icon: b.data.image });
          }
        }
      }
    }
    if (!list.length) {
      throw Error('暂无套装部件');
    }

    return list;
  });
}
