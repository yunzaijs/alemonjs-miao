import { catalog, pieces, cached, modernPage, request, plainText } from './wiki.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';

const aliases = new Map(Object.entries({
    魔女: '炽烈的炎之魔女',
    冰套: '冰风迷途的勇士',
    风套: '翠绿之影',
    草套: '深林的记忆',
    绝缘: '绝缘之旗印',
    宗室: '昔日宗室之仪',
    猎人套: '逐影猎人',
    乐团: '流浪大地的乐团',
    角斗士: '角斗士的终幕礼',
    护摩: '护摩之杖',
    绿剑: '磐岩结绿',
    薙刀: '薙草之稻光',
    雾切: '雾切之回光',
    若水弓: '若水',
    天空弓: '天空之翼',
    狼末: '狼的末路',
    阿莫斯: '阿莫斯之弓',
    夜色: '于夜色中'
}));
function selectEquipment(rows, keyword) {
    const term = aliases.get(keyword) ?? keyword;
    const exact = rows.find(x => x.name === term);
    if (exact) {
        return [exact];
    }
    return rows.filter(x => x.name.includes(term));
}
function sumMaterials(items) {
    const totals = new Map();
    for (const x of items) {
        const name = x.name ?? x.nickname;
        const n = Number(x.num ?? x.amount);
        if (!name || !Number.isFinite(n) || n <= 0) {
            continue;
        }
        const current = totals.get(name);
        if (current) {
            current.num += n;
        }
        else {
            totals.set(name, { name, icon: x.icon ?? x.img ?? '', num: n });
        }
    }
    return [...totals.values()];
}
const clean = (s) => plainText(s.replace(/<\/?(?:span|strong|em|b|i)\b[^>]*>/gi, '')).replace(/ *[：:] */g, ' ');
function legacyEquipment(html, sr) {
    let level = '', skill = '', stats = [];
    const items = [];
    for (const match of html.matchAll(/data-data="([^"]+)"/g)) {
        let blocks;
        try {
            blocks = JSON.parse(decodeURIComponent(match[1]));
        }
        catch {
            continue;
        }
        if (!Array.isArray(blocks)) {
            continue;
        }
        for (const b of blocks) {
            const data = b.data;
            if (!data) {
                continue;
            }
            if (b.partKey === 'description' && !sr && typeof data.content === 'string' && !skill) {
                skill = clean(data.content);
            }
            if (b.partKey === 'main' && sr && typeof data.skill === 'string' && !skill) {
                skill = clean(data.skill);
            }
            if (b.partKey === 'value' && !level) {
                const rows = sr ? data.material : data.data;
                if (!Array.isArray(rows) || !rows.length) {
                    continue;
                }
                const last = rows[rows.length - 1];
                level = String(last.name_ ?? last.name ?? '');
                if (sr) {
                    stats = ['生命值 ' + last.life, '攻击力 ' + last.attack, '防御力 ' + last.defense].filter(x => !x.includes('undefined'));
                }
                else {
                    stats = (last.basic ?? []).map((x) => clean(x.value)).filter(Boolean);
                    for (const row of rows) {
                        items.push(...(row.material ?? []));
                    }
                }
            }
            if (sr && b.partKey === 'material') {
                for (const step of data.attr ?? []) {
                    items.push(...(step.material ?? []));
                }
            }
        }
    }
    return { level, skill, stats, materials: sumMaterials(items) };
}
function newEquipment(modules) {
    let level = '', skill = '', stats = [];
    const items = [];
    for (const mod of modules) {
        for (const c of mod.components ?? []) {
            if (c.component_id === 'good_desc' && !skill) {
                skill = clean(JSON.parse(c.data).rich_text ?? '');
            }
            if (c.component_id !== 'equipment_growth_info' || level) {
                continue;
            }
            const rows = JSON.parse(c.data).list ?? [];
            const last = rows[rows.length - 1];
            if (!last) {
                continue;
            }
            level = last.tab_name ?? '';
            stats = clean((last.attr?.[0]?.value ?? []).join('\n'))
                .split('\n')
                .filter(Boolean);
            for (const row of rows) {
                items.push(...(row.materials ?? []));
            }
        }
    }
    return { level, skill, stats, materials: sumMaterials(items) };
}
function details(id, sr) {
    return cached('gear-' + (sr ? 'sr' : 'gs') + '-' + id, 7 * 86400000, async () => {
        let data;
        if (!sr && id >= 500000) {
            data = newEquipment((await modernPage(id)).modules);
        }
        else {
            const { content } = await request(sr ? 19 : 5, id);
            data = legacyEquipment((content.contents ?? []).map((x) => x.text).join('\n'), sr);
        }
        if (!data.skill && !data.stats.length) {
            throw Error('词条缺少装备数据');
        }
        return data;
    });
}
async function lookupEquipment(text) {
    const groups = miaoRouteRules.weaponWiki.exec(text)?.groups;
    const term = (groups?.weapon ?? groups?.lookup ?? '').trim();
    if (!term) {
        return '请输入装备名称。';
    }
    const sr = text.includes('星铁') || text.includes('光锥');
    const set = /圣遗物|套装/.test(text);
    if (sr && set) {
        return '圣遗物套装查询仅支持原神。';
    }
    const [weaponRows, setRows] = await Promise.all([set ? [] : catalog(sr ? 19 : 5), sr || (!set && !groups?.lookup) ? [] : catalog(218)]);
    const candidates = selectEquipment([...weaponRows, ...setRows], term);
    if (!candidates.length) {
        return '目录中没有匹配的装备。请使用完整名称，或试试 /喵喵查看装备 魔女';
    }
    if (candidates.length > 1) {
        return ('请指定装备全名，例如 ' +
            candidates
                .slice(0, 5)
                .map(x => x.name)
                .join('、'));
    }
    const entry = candidates[0];
    const artifact = setRows.includes(entry);
    const info = artifact ? null : await details(entry.id, sr).catch(() => null);
    const parts = artifact ? await pieces(entry.id).catch(() => null) : null;
    const game = sr ? 'sr' : 'gs';
    const type = artifact ? '圣遗物套装' : sr ? '光锥' : '武器';
    return { game, type, name: entry.name, icon: entry.icon, tags: entry.tags, info, parts: parts ?? [], effects: entry.effects ?? [] };
}

export { legacyEquipment, lookupEquipment, newEquipment, selectEquipment };
