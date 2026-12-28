import { GS_CHARACTER_DATA } from '../../assets/gs/character/index.js';
import { SR_CHARACTER_DATA } from '../../assets/sr/character/index.js';
import { loadGsCharacter, ELEM_CN, WEAPON_CN } from './gsData.js';
import { loadSrCharacter } from './srData.js';
import { GS_CHARACTERS } from './characters.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';

const tables = {};
const clean = (v) => v
    .replace(/<[^>]*>/g, '')
    .replace(/\\n|\s+/g, ' ')
    .trim();
function row(game, name) {
    if (game === 'gs') {
        const c = loadGsCharacter(name);
        if (!c) {
            return null;
        }
        return {
            name,
            star: c.star,
            tags: [ELEM_CN[c.elem] || c.elem, WEAPON_CN[c.weapon] || c.weapon, c.allegiance],
            birth: c.birthday,
            skills: c.talents.map(x => x.name),
            constellations: c.constellations.map(x => x.name),
            cv: [c.cncv, c.jpcv],
            materials: Object.values(c.materials).filter(Boolean),
            lines: [c.desc, ...c.talents.flatMap(t => [t.name, ...t.desc])].map(clean),
            stats: [c.baseAttr.hp, c.baseAttr.atk, c.baseAttr.def].map(x => (x ? String(Math.round(x)) : '—'))
        };
    }
    const c = loadSrCharacter(name);
    if (!c) {
        return null;
    }
    return {
        name,
        star: c.rarity,
        tags: [c.element, c.path],
        birth: '',
        skills: c.skills.map(x => x.name),
        constellations: c.eidolons.map(x => x.name),
        cv: [c.cncv, c.jpcv],
        materials: c.materials.map(t => t.name).filter(Boolean),
        lines: [c.desc, ...c.skills.flatMap(t => [t.name, t.simple_desc])].map(clean),
        stats: ['hp', 'atk', 'def', 'speed'].map(k => String(c.baseAttr.find(t => t.key === k)?.num ?? '—'))
    };
}
function characterTable(game) {
    return (tables[game] ??= Object.keys(game === 'gs' ? GS_CHARACTER_DATA : SR_CHARACTER_DATA)
        .map(name => row(game, name))
        .filter((v) => !!v));
}
const normalize = (v) => v
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[「」·•\s]/g, '');
function match(c, mode, term) {
    const needle = normalize(term);
    const has = (v) => normalize(v).includes(needle);
    switch (mode) {
        case '角色筛选':
            return term
                .split(/\s+/)
                .every(w => [...c.tags, c.star + '星', c.name].some(v => v && normalize(v) === normalize(w.replace('五星', '5星').replace('四星', '4星').replace(/属性$/, ''))))
                ? c.materials.slice(0, 3).join(' · ') || '暂无材料'
                : null;
        case '材料反查':
            return c.materials.filter(has).join(' · ') || null;
        case '声优查询':
            return c.cv.some(has) ? c.cv.map((v, i) => (i ? '日配 ' : '中配 ') + (v || '—')).join(' · ') : null;
        case '生日查询': {
            const date = term.match(/^(\d{1,2})(?:月|[./-])?(\d{1,2})?日?$/);
            const [m, d] = c.birth.split('-').map(Number);
            return date && m === Number(date[1]) && (!date[2] || d === Number(date[2])) ? m + '月' + d + '日' : null;
        }
        case '文本检索': {
            const line = c.lines.find(v => v?.toLowerCase().includes(term.toLowerCase()));
            if (!line) {
                return null;
            }
            const start = Math.max(0, line.toLowerCase().indexOf(term.toLowerCase()) - 16);
            return (start ? '…' : '') + line.slice(start, start + 100) + (line.length > start + 100 ? '…' : '');
        }
        default:
            return null;
    }
}
function libraryQuery(text) {
    const [, a, b, mode, raw = ''] = miaoRouteRules.library.exec(text) ?? [];
    if (!mode) {
        throw Error('无法识别资料查询');
    }
    const game = (a || b) === '星铁' ? 'sr' : 'gs';
    const term = raw
        .trim()
        .replace(/(?:^|\s+)第\d+页$/, '')
        .trim();
    const pageNum = Number(raw.trim().match(/第(\d+)页$/)?.[1]) || 1;
    const base = '/' + (game === 'gs' ? '原神' : '星铁') + mode + (term ? ' ' + term : '');
    const compare = mode === '角色对比';
    const all = characterTable(game);
    let hint = game === 'sr' && mode === '生日查询' ? '当前星铁角色库没有生日字段，请使用 /原神生日查询 7月' : '未找到匹配项，请检查名称或改用较短的关键词。';
    const entries = [];
    if (compare) {
        const names = term.split(/\s*(?:对比|vs|[,，/])\s*|\s+/i).filter(Boolean);
        for (const name of names) {
            const exact = all.find(x => normalize(x.name) === normalize(name));
            const role = exact ?? (game === 'gs' ? all.find(x => x.name === Object.values(GS_CHARACTERS).find(t => t.abbr === name)?.name) : undefined);
            if (role) {
                entries.push({ role, detail: role.materials.join(' · ') });
            }
        }
        if (names.length !== 2 || entries.length !== 2 || entries[0].role === entries[1].role) {
            entries.length = 0;
            hint = '请输入两名不同的角色，例 ' + (game === 'gs' ? '/原神角色对比 胡桃 行秋' : '/星铁角色对比 希儿 景元');
        }
    }
    else if (!normalize(term) && mode !== '角色筛选') {
        hint = '请在指令后空一格输入关键词，可查看 /喵喵帮助。';
    }
    else {
        for (const role of all) {
            const detail = match(role, mode, term);
            if (detail) {
                entries.push({ role, detail });
            }
        }
    }
    const size = mode === '文本检索' ? 5 : 8;
    const pages = Math.max(1, Math.ceil(entries.length / size)), page = Math.min(pageNum, pages);
    return { game, mode, term, compare, base, hint, page, pages, total: entries.length, items: entries.slice((page - 1) * size, page * size) };
}

export { characterTable, libraryQuery };
