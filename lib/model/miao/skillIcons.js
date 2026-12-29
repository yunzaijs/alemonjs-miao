import { cached, modernPage, request, plainText } from './wiki.js';

const canonical = (name) => plainText(name)
    .replace(/^【\d+】/, '')
    .replace(/[\s「」『』]/g, '')
    .replace(/[•・]/g, '·');
function skillIcons(modules) {
    const result = {};
    function add(group, title, icon) {
        if (typeof title !== 'string' || !icon || !/^https:\/\/[\w.-]+\.mihoyo\.com\//i.test(icon)) {
            return;
        }
        const key = group + ':' + canonical(title);
        if (!Object.hasOwn(result, key)) {
            result[key] = icon;
        }
    }
    function table(cell) {
        if (typeof cell === 'string') {
            add('cons', cell, cell.match(/data-image-url="([^"]+)"/)?.[1]);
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
                        add('talent', item.name, item.icon);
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
            }
            catch {
                continue;
            }
        }
    }
    return result;
}
async function fillSkillIcons(game, id, groups, prepare) {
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
    const pending = [];
    const targets = [];
    for (const type of ['talent', 'cons']) {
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

export { fillSkillIcons, skillIcons };
