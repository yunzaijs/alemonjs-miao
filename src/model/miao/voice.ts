import { randomInt } from 'node:crypto';
import { cached, catalog, plainText, request } from './wiki';
import { characterTable } from './library';
import { GS_CHARACTERS } from './characters';
import { miaoRouteRules } from '@src/constants/mihoyo';

type Game = 'gs' | 'sr';
export const languages = ['中', '日', '英', '韩'] as const;
type Lang = (typeof languages)[number];
type Clip = { name: string; content: string; audio?: string; audioUrl?: string };
type Group = { name_?: string; items?: Clip[]; tabName?: string; cvName?: string; table?: Clip[] };
type Line = { index: number; title: string; text: string; links: Partial<Record<Lang, string>> };
type Info = { contents?: { text: string }[]; rpg_new_tmp_content?: { modules?: { components?: { componentId: string; data: string }[] }[] } };
function groups(game: Game, info: Info): Group[] {
  const result: Group[] = [];

  if (game === 'sr') {
    for (const mod of info.rpg_new_tmp_content?.modules ?? []) {
      for (const c of mod.components ?? []) {
        if (c.componentId === 'role_voice') {
          result.push(...JSON.parse(c.data).list);
        }
      }
    }
  } else {
    for (const section of info.contents ?? []) {
      for (const match of section.text.matchAll(/data-data="([^"]*voiceTab[^"]*)"/g)) {
        try {
          const blocks = JSON.parse(decodeURIComponent(match[1]));

          for (const b of [blocks].flat()) {
            if (b?.partKey === 'voiceTab' && Array.isArray(b.data?.attr)) {
              result.push(...b.data.attr);
            }
          }
        } catch {
          continue;
        }
      }
    }
  }

  return result;
}
const norm = (s: string) => s
    .normalize('NFKC')
    .replace(/[·•。….\s]/g, '')
    .toLowerCase();

export function allowed(value?: string) {
  return typeof value === 'string' && /^https:\/\/(?:uploadstatic|act-upload)\.mihoyo\.com\/(?:ys-obc|sr-wiki)\/[\w/-]+\.(?:mp3|wav|ogg|m4a)$/i.test(value)
    ? value
    : '';
}
export function parseVoices(game: Game, info: Info) {
  const rows: Line[] = [];
  const names: Partial<Record<Lang, string>> = {};
  const byName = new Map<string, Line>();
  const list = groups(game, info);

  for (const lang of languages) {
    for (const group of list) {
      const label = group.name_ ?? group.tabName ?? '';

      if ((label.startsWith('汉') ? '中' : label[0]) !== lang) {
        continue;
      }
      if (group.cvName) {
        names[lang] = plainText(group.cvName);
      }
      const seen = new Map<string, number>();

      for (const item of group.items ?? group.table ?? []) {
        if (!item?.name) {
          continue;
        }
        const title = plainText(item.name);
        const n = norm(title);

        if (!n) {
          continue;
        }
        const count = (seen.get(n) ?? 0) + 1;

        seen.set(n, count);
        const key = n + '#' + count;
        let line = byName.get(key);

        if (!line) {
          line = { title, index: rows.length + 1, text: plainText(item.content ?? ''), links: {} };
          byName.set(key, line);
          rows.push(line);
        }
        const link = allowed(item.audio ?? item.audioUrl);

        if (link) {
          line.links[lang] = link;
        }
      }
    }
  }

  return { rows, names };
}
export async function loadVoices(game: Game, name: string) {
  const channel = game === 'gs' ? 25 : 18;
  const entry = (await catalog(channel)).find(x => x.name === name);

  if (!entry) {
    return null;
  }

  return cached('voice-' + game + '-' + entry.id, 86400000, async () => {
    const data = await request(channel, entry.id);
    const result = parseVoices(game, data.content);

    if (!result.rows.length) {
      throw Error('百科未收录语音');
    }

    return result;
  });
}
export async function voice(text: string, source = loadVoices) {
  const q = miaoRouteRules.voice.exec(text)?.groups;

  if (!q || (q.langPrefix && q.language)) {
    return '请只指定一种语言，例如 /胡桃日语语音 1。';
  }
  const lang = (q.langPrefix?.[0] ?? q.language?.[0] ?? '中') as Lang;
  const name = q.character;
  const gs = characterTable('gs');
  const sr = characterTable('sr');
  const role = gs.find(x => x.name === name) ?? gs.find(x => x.name === Object.values(GS_CHARACTERS).find(v => v.abbr === name)?.name);
  const game: Game = text.slice(1).startsWith('星铁') || (!text.slice(1).startsWith('原神') && !role) ? 'sr' : 'gs';
  const character = game === 'gs' ? role : sr.find(x => x.name === name);

  if (!character) {
    return '该游戏暂未收录此角色。';
  }
  const result = await source(game, character.name);

  if (!result?.rows.length) {
    return '百科暂未收录该角色的语音。';
  }
  const query = (q.query ?? '').trim();
  const pageOnly = /^第(\d+)页$/.exec(query);
  const term = pageOnly ? '' : query;
  const number = !q.list && /^\d+$/.test(term) ? Number(term) : null;
  const filter = norm(term);
  const matches = result.rows.filter(x => (number !== null ? x.index === number : !term || (!!filter && norm(x.title + ' ' + x.text).includes(filter))));

  if (!matches.length) {
    return '没有匹配的语音，请检查编号或关键词。';
  }
  const page = Number(q.page ?? pageOnly?.[1] ?? 1);
  const pages = Math.ceil(matches.length / 6);

  if (page < 1 || page > pages) {
    return '查询结果共有 ' + pages + ' 页。';
  }
  const list = !!q.list || !!pageOnly || !!q.page || (!!term && matches.length > 1);
  const selected = list ? undefined : matches[randomInt(matches.length)];
  const rows = selected ? [selected] : matches.slice((page - 1) * 6, page * 6);
  const cv = result.names[lang] ?? (lang === '中' ? character.cv[0] : lang === '日' ? character.cv[1] : '');

  return { game, name: character.name, star: character.star, lang, cv, term, total: result.rows.length, count: matches.length, rows, page, pages, selected };
}
export type VoiceReport = Exclude<Awaited<ReturnType<typeof voice>>, string>;
