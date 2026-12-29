import { cached, modernPage, plainText, request } from './wiki.js';

type Module = { name: string; components?: { component_id?: string; componentId?: string; data: string }[] };
type Skill = { name: string; icon?: string };
type Group = 'talent' | 'cons';
const canonical = (name: string) => plainText(name)
    .trim()
    .normalize('NFKC')
    .replace(/^【\d+】/, '')
    .replace(/[\s「」『』]/g, '')
    .replace(/[•・]/g, '·');

export function skillIcons(modules: Module[]) {
  const result: Record<string, string> = {};

  function add(group: Group, title: string, icon?: string) {
    if (typeof title !== 'string' || !icon || !/^https:\/\/[\w.-]+\.mihoyo\.com\//i.test(icon)) {
      return;
    }
    const key = group + ':' + canonical(title);

    if (!Object.hasOwn(result, key)) {
      result[key] = icon;
    }
  }
  function table(cell: string) {
    if (typeof cell === 'string') {
      const rows = cell.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) ?? [cell];

      for (const row of rows) {
        const head = row.match(/<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/i)?.[0] ?? row;

        add('cons', head, head.match(/data-image-url="([^"]+)"/)?.[1]);
      }
    }
  }
  for (const mod of modules) {
    for (const c of mod.components ?? []) {
      const kind = c.component_id ?? c.componentId;

      if (!['role_talent', 'trace_graph', 'multi_table', 'character_rich'].includes(kind ?? '')) {
        continue;
      }
      try {
        const data = JSON.parse(c.data);

        if (kind === 'role_talent') {
          for (const item of data.list) {
            add('talent', item.title, item.icon);
          }
        }
        if (kind === 'trace_graph') {
          for (const item of data.points) {
            for (const title of item.name.split(/[|/]/).filter(Boolean)) {
              add('talent', title, item.icon);
            }
          }
        }
        if (mod.name === '命之座' && kind === 'multi_table') {
          for (const t of data.tables) {
            for (const row of t.row) {
              table(row[0]);
            }
          }
        }
        if (mod.name === '角色星魂' && kind === 'character_rich') {
          for (const row of data.richText.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
            table(row[1]);
          }
        }
      } catch {
        continue;
      }
    }
  }

  return result;
}

export async function fillSkillIcons(game: 'gs' | 'sr', id: number, groups: Record<Group, Skill[]>, prepare: (items: Skill[]) => Promise<void>) {
  const icons = await cached('skill-icons-' + game + '-' + id, 7 * 86400000, async () => {
    const page = game === 'gs' ? await modernPage(id) : (await request(18, id)).content?.rpg_new_tmp_content;
    const result = skillIcons(page?.modules ?? []);

    if (!Object.keys(result).length) {
      throw Error('百科未提供可用的技能图标');
    }

    return result;
  });

  if (!icons) {
    return;
  }
  const pending: Skill[] = [];
  const targets: Skill[] = [];

  for (const type of ['talent', 'cons'] as const) {
    for (const item of groups[type]) {
      const icon = icons[type + ':' + canonical(item.name)];

      if (item.icon || !icon) {
        continue;
      }
      targets.push(item);
      pending.push({ name: item.name, icon });
    }
  }
  if (!pending.length) {
    return;
  }
  await prepare(pending);
  pending.forEach((item, i) => {
    if (item.icon?.startsWith('data:image/')) {
      targets[i].icon = item.icon;
    }
  });
}
