import { storyBody } from './stories';
import { getIoRedis } from '@alemonjs/db';
import { article, catalog, enemy, type Channel, type Entry } from './wiki';
import { miaoRouteRules } from '@src/constants/mihoyo';

type Row = Entry & { note: string };
type Game = 'gs' | 'sr';
export type ArchiveData = {
  game: Game;
  title: string;
  meta: string;
  header: string;
  rows: Row[];
  page: number;
  pages: number;
  total: number;
  base: string;
  hint: string;
  progress?: number;
  body?: string;
  monster?: NonNullable<Awaited<ReturnType<typeof enemy>>>['info'];
};
function listing(d: ArchiveData, rows: Row[], limit = 7) {
  d.total = rows.length;
  d.pages = Math.max(1, Math.ceil(rows.length / limit));
  d.page = Math.min(d.page, d.pages);
  d.rows = rows.slice((d.page - 1) * limit, d.page * limit);

  return d;
}
const normal = (s: string) => s.normalize('NFKC').replace(/\s/g, '').toLowerCase();

export function resolveMarks(rows: Entry[], arg: string) {
  const ids = new Set<number>();
  const missed: string[] = [];

  for (const name of arg
    .split(/[,，、\n;；]+/)
    .map(x => x.trim())
    .filter(Boolean)) {
    const matches = rows.filter(x => String(x.id) === name || normal(x.name) === normal(name));

    if (matches.length === 1) {
      ids.add(matches[0].id);
    } else {
      missed.push(name);
    }
  }

  return { ids: [...ids].map(String), missed };
}
async function checklist(d: ArchiveData, all: Entry[], term: string, user: string, mode: string) {
  const db = getIoRedis();
  const key = 'data:alemonjs-miao:achievement:' + user;
  const update = ['成就标记', '成就导入', '成就取消'].includes(mode);

  if (update) {
    const { ids, missed } = resolveMarks(all, term);

    if (!ids.length || missed.length) {
      throw Error('未修改。请用唯一成就名或百科编号，多个用逗号分隔。未识别或重名：' + missed.slice(0, 5).join('、'));
    }
    if (mode === '成就取消') {
      await db.srem(key, ...ids);
    } else {
      await db.sadd(key, ...ids);
    }
    d.meta = (mode === '成就取消' ? '已取消 ' : '已标记 ') + ids.length + ' 项 · 个人清单';
    d.base = '/原神成就缺项';
    term = '';
  }
  const done = new Set(await db.smembers(key));
  const selected = all.filter(x => [x.name, ...x.tags, String(x.id)].some(v => v.includes(term)));
  const missing = selected.filter(x => !done.has(String(x.id)));
  const n = selected.length - missing.length;

  d.progress = selected.length ? n / selected.length : 0;
  d.header = '已标记 ' + n + ' / ' + selected.length + ' · 未标记 ' + missing.length;
  d.hint = selected.length ? '本组全部标记完成' : '未找到该成就或分类';
  d.title = '成就缺项';

  return listing(
    d,
    missing.map(x => ({ ...x, note: (x.tags[0] || '成就') + ' · 编号 ' + x.id }))
  );
}
function snippet(text: string, pos: number, len: number) {
  const start = Math.max(0, pos - 24),
    end = pos + Math.min(len, 50) + 58;

  return (start ? '…' : '') + text.slice(start, end).replace(/\s+/g, ' ') + (end < text.length ? '…' : '');
}
async function fullText(d: ArchiveData, channel: Channel, all: Entry[], term: string) {
  const stories = channel === 25 || channel === 18;

  if (stories && (!term || term.length > 40)) {
    throw Error('请提供 1 至 40 字的关键词，例如 /原神故事全文 往生堂');
  }
  if (!term) {
    throw Error('请提供正文关键词，例如 /原神书籍全文 野猪');
  }
  const rows: Row[] = [];
  let count = 0;

  for (let i = 0; i < all.length; i += 20) {
    const batch = all.slice(i, i + 20);
    const texts = await Promise.all(batch.map(x => (stories ? storyBody(channel, x.id, '', true) : article(channel, x.id, true))));

    texts.forEach((text, j) => {
      if (!text) {
        return;
      }
      count++;
      const pos = stories ? text.toLowerCase().indexOf(term.toLowerCase()) : text.indexOf(term);

      if (pos >= 0) {
        rows.push({ ...batch[j], note: snippet(text, pos, term.length) });
      }
    });
  }
  d.meta = '正文已索引 ' + count + ' / ' + all.length + ' · ' + term;
  d.header = '匹配 ' + rows.length + (stories ? ' 名角色' : ' 部');
  d.hint = count === all.length ? '没有匹配的正文' : '本地索引未覆盖全部书籍，请先按书名阅读或让管理员运行 wiki:sync';

  if (stories && count < all.length) {
    d.hint = '仅搜索本地已缓存的故事。可先按角色阅读，或由管理员运行 yarn wiki:stories。';
  }

  return listing(d, rows, 4);
}
export async function archiveQuery(text: string, user: string) {
  const [, prefix, mode, raw = ''] = miaoRouteRules.archive.exec(text.trim()) ?? [];

  if (!mode) {
    throw Error('无法识别指令');
  }
  const game = prefix === '星铁' ? 'sr' : 'gs';
  const term = raw
    .trim()
    .replace(/(?:^|\s+)第\d+页$/, '')
    .trim();
  const page = Number(raw.match(/第(\d+)页$/)?.[1]) || 1;
  const channel: Channel = mode.startsWith('成就') ? 252 : mode === '敌人图鉴' ? 6 : game === 'sr' ? 31 : 68;

  if (game === 'sr' && channel !== 31) {
    throw Error('该查询暂支持原神');
  }
  const base = '/' + (game === 'sr' ? '星铁' : '原神') + mode + (term ? ' ' + term : '');
  const d: ArchiveData = {
    game,
    title: mode,
    meta: term || '米游社百科',
    base,
    page,
    pages: 1,
    total: 0,
    header: '',
    rows: [],
    hint: '未找到匹配词条，请试试更短的关键词'
  };

  if (mode === '故事全文') {
    const source = game === 'gs' ? 25 : 18;

    return fullText(d, source, await catalog(source), term);
  }
  if (mode === '角色故事') {
    const source = game === 'gs' ? 25 : 18;
    const [name, ...words] = term.split(/\s+/);

    if (!name || term.length > 80) {
      throw Error('请提供角色名和可选关键词，例如 /原神角色故事 胡桃 往生堂');
    }
    const entry = (await catalog(source)).find(x => x.name === name || String(x.id) === name);

    if (!entry) {
      throw Error('请提供百科中的完整角色名。');
    }
    const query = words.join(' ');
    const body = await storyBody(source, entry.id, query);

    if (!body) {
      throw Error('该角色的故事没有匹配段落，请换一个关键词。');
    }
    const pages = readingPages(body);

    d.header = entry.name;
    d.meta = query ? '匹配段落 · ' + query : '米游社百科';
    d.rows = [{ ...entry, note: '' }];
    d.total = 1;
    d.pages = pages.length;
    d.page = Math.min(page, d.pages);
    d.body = pages[d.page - 1];

    return d;
  }
  const all = await catalog(channel);

  if (channel === 252) {
    d.meta = '个人标记清单 · ' + (term || '全部分类');

    return checklist(d, all, term, user, mode);
  }
  if (mode === '书籍全文') {
    return fullText(d, channel, all, term);
  }
  const exact = all.find(x => x.name === term || String(x.id) === term);
  const found = all.filter(x => [x.name, ...x.tags].some(v => normal(v).includes(normal(term))));
  const entry = exact ?? (found.length === 1 ? found[0] : undefined);

  if (entry) {
    const legacy = channel === 6 && entry.id < 500000 ? await enemy(entry.id) : null;

    if (legacy?.info) {
      d.header = entry.name;
      d.meta = entry.tags.slice(0, 3).join(' · ');
      d.rows = [{ ...entry, note: '' }];
      d.monster = legacy.info;
      d.total = 1;
      d.page = 1;

      return d;
    }
    const body = legacy?.text ?? (await article(channel, entry.id));

    if (!body) {
      throw Error('正文暂不可用');
    }
    const pages = readingPages(body);

    d.title = channel === 6 ? '敌人图鉴' : game === 'sr' ? '阅读物' : '提瓦特书架';
    d.header = entry.name;
    d.meta = entry.tags.slice(0, 3).join(' · ') || '米游社百科';
    d.rows = [{ ...entry, note: '' }];
    d.pages = Math.max(1, pages.length);
    d.page = Math.min(page, d.pages);
    d.total = 1;
    d.body = pages[d.page - 1];

    return d;
  }
  d.header = '目录 · ' + found.length + ' 条';

  return listing(
    d,
    found.map(x => ({ ...x, note: x.tags.slice(0, 3).join(' · ') || '米游社百科' }))
  );
}

function readingPages(body: string) {
  const chars = Array.from(body.replace(/\n{2,}/g, '\n'));
  const pages: string[] = [];
  let part = '',
    lines = 0,
    col = 0;

  for (const ch of chars) {
    if (ch === '\n' || col >= 23) {
      lines++;
      col = 0;
    }
    if (lines >= 19) {
      pages.push(part);
      part = '';
      lines = 0;
    }
    part += ch;
    col++;
  }
  if (part) {
    pages.push(part);
  }

  return pages;
}
