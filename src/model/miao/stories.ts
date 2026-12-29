import { cached, plainText, request } from './wiki';

type Info = { contents?: { text: string }[]; rpg_new_tmp_content?: { modules?: { name: string; components?: { data: string }[] }[] } };
export function storySections(info: Info) {
  const sections = new Map<string, string>();

  function add(title: unknown, body: unknown) {
    if (typeof title !== 'string' || typeof body !== 'string') {
      return;
    }
    const label = plainText(title),
      value = plainText(body);

    if (/^角色故事/.test(label) && value) {
      sections.set(label, value);
    }
  }
  for (const mod of info.rpg_new_tmp_content?.modules ?? []) {
    if (mod.name !== '角色故事') {
      continue;
    }
    for (const c of mod.components ?? []) {
      try {
        for (const row of JSON.parse(c.data).list) {
          add(row.tabName, row.desc);
        }
      } catch {
        continue;
      }
    }
  }
  for (const content of info.contents ?? []) {
    for (const match of content.text.matchAll(/data-data="([^"]+)"/g)) {
      try {
        for (const item of [JSON.parse(decodeURIComponent(match[1]))].flat()) {
          if (item?.partKey === 'main') {
            add(item.data?.title, item.data?.content);
          }
        }
      } catch {
        continue;
      }
    }
  }

  return Array.from(sections, ([title, text]) => ({ title, text }));
}
export async function storyBody(channel: 18 | 25, id: number, query: string, local = false) {
  const sections = await cached(
    'role-story-' + channel + '-' + id,
    86400000,
    async () => {
      const rows = storySections((await request(channel, id)).content);

      if (!rows.length) {
        throw Error('该角色暂未收录故事。');
      }

      return rows;
    },
    local
  );
  const key = query.normalize('NFKC').toLowerCase();
  const output: string[] = [];

  for (const { title, text } of sections ?? []) {
    const paragraphs = title.normalize('NFKC').toLowerCase().includes(key)
      ? text
      : text
          .split('\n')
          .filter(s => s.normalize('NFKC').toLowerCase().includes(key))
          .join('\n');

    if (paragraphs) {
      output.push(title + '\n' + paragraphs);
    }
  }

  return output.join('\n\n');
}
