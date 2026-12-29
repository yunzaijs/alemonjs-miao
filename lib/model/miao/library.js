import { materialUse } from './srTraining.js';
import { publicFilter, publicTraits } from './libraryFilter.js';
import { GS_CHARACTER_DATA } from '../../assets/gs/character/index.js';
import { SR_CHARACTER_DATA } from '../../assets/sr/character/index.js';
import { loadGsCharacter, ELEM_CN, WEAPON_CN } from './gsData.js';
import { loadSrCharacter } from './srData.js';
import { findAliases } from './roleAlias.js';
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
            features: publicTraits(c),
            tags: [ELEM_CN[c.elem] || c.elem, WEAPON_CN[c.weapon] || c.weapon, c.allegiance],
            birth: validBirthday(c.birthday),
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
function validBirthday(raw) {
    const date = /^(\d{1,2})-(\d{1,2})$/.exec(raw);
    if (!date) {
        return '';
    }
    const month = Number(date[1]), day = Number(date[2]);
    return month >= 1 && month <= 12 && day >= 1 && day <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ? month + '-' + day : '';
}
function actors(raw) {
    return (raw || '')
        .split(/[&＆、／/，,]/)
        .map(s => s.trim())
        .filter(s => s && !/^[-—\s]+$|^(?:未知|暂无|无|待定|未公开)$/.test(s));
}
const actorKey = normalize;
function match(c, mode, term) {
    const needle = normalize(term);
    const has = (v) => normalize(v).includes(needle);
    switch (mode) {
        case '材料反查':
            return c.materials.filter(has).join(' · ') || null;
        case '声优查询': {
            const exact = /^(中配|日配) +(.+)$/.exec(term);
            const found = exact
                ? actors(c.cv[exact[1] === '中配' ? 0 : 1]).some(v => actorKey(v) === actorKey(exact[2]))
                : c.cv.some(v => actors(v).length && has(v));
            return found ? c.cv.map((v, i) => (i ? '日配 ' : '中配 ') + (v || '—')).join(' · ') : null;
        }
        case '生日查询': {
            const date = term.match(/^(\d{1,2})(?:月|[./-])?(\d{1,2})?日?$/);
            const [m, d] = c.birth.split('-').map(Number);
            return c.birth && date && m === Number(date[1]) && (!date[2] || d === Number(date[2])) ? m + '月' + d + '日' : null;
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
function libraryQuery(text, custom = []) {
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
    const materialKey = (value) => normalize(value).replace(/[《》]/g, '');
    const materialTerm = materialKey(term);
    const railMaterials = game === 'sr' && mode === '材料反查' && !!materialTerm;
    const entries = [];
    if (mode === '角色筛选') {
        const filter = publicFilter(all, term, word => findAliases(word, game, custom)[0]?.name);
        if (term === '帮助') {
            hint =
                (game === 'gs'
                    ? '示例 /原神角色筛选 璃月 火 水 五星。可选地区、性别、元素、武器、星级、突破暴伤、夜魂、护盾、生命沙、火伤杯、双暴头等。能力标签依据技能文字推断。'
                    : '示例 /星铁角色筛选 量子 巡猎 五星。可选属性、命途、星级。') + ' 同类取任一，不同类别同时满足。';
        }
        else if (filter.error) {
            hint = filter.error;
        }
        else {
            for (const role of all) {
                if (!filter.matches(role)) {
                    continue;
                }
                const f = role.features;
                entries.push({
                    role,
                    detail: f && /沙|杯|头|冠|帽/.test(term)
                        ? '主词条参考 · ' + f.mains.map(slot => slot.join('/') || '—').join(' · ')
                        : f
                            ? [f.region, f.gender, f.ascension, ...f.capabilities].filter(Boolean).join(' · ')
                            : role.materials.slice(0, 3).join(' · ') || '暂无材料'
                });
            }
            entries.sort((a, b) => filter.compare(a.role, b.role));
        }
    }
    else if (compare) {
        const names = term.split(/\s*(?:对比|vs|[,，/])\s*|\s+/i).filter(Boolean);
        for (const name of names) {
            const exact = all.find(x => normalize(x.name) === normalize(name));
            const other = findAliases(name, game, custom)[0]?.name;
            const role = exact ?? all.find(x => x.name === other);
            if (role) {
                entries.push({ role, detail: role.materials.join(' · ') });
            }
        }
        if (names.length !== 2 || entries.length !== 2 || entries[0].role === entries[1].role) {
            entries.length = 0;
            hint = '请输入两名不同的角色，例 ' + (game === 'gs' ? '/原神角色对比 胡桃 行秋' : '/星铁角色对比 希儿 景元');
        }
    }
    else if (railMaterials) {
        for (const role of all) {
            const training = materialUse(role.name);
            const uses = training?.uses.filter(x => materialKey(x.name).includes(materialTerm));
            if (!training || !uses?.length) {
                continue;
            }
            const detail = uses
                .map(x => x.name + (x.num === null ? ' · 合计未知' : ' ×' + x.num) + '（晋阶 ' + x.promotion + '，技能 ' + (x.skill ?? '未知') + '，解锁 ' + x.extra + '）')
                .join(' · ');
            entries.push({ role, detail, uses, guide: training.name });
        }
        entries.sort((a, b) => (b.uses?.[0].num ?? -1) - (a.uses?.[0].num ?? -1));
    }
    else if (!normalize(term) || (game === 'sr' && mode === '材料反查' && !materialTerm)) {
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
    const materialNames = new Set(entries.flatMap(x => x.uses?.map(u => u.name) ?? []));
    const singleMaterial = materialNames.size === 1 ? [...materialNames][0] : undefined;
    const size = mode === '文本检索' || materialNames.size > 1 ? 5 : 8;
    const pages = Math.max(1, Math.ceil(entries.length / size)), page = Math.min(pageNum, pages);
    return {
        game,
        mode,
        term,
        compare,
        base,
        hint,
        page,
        pages,
        singleMaterial,
        railMaterials,
        total: entries.length,
        items: entries.slice((page - 1) * size, page * size)
    };
}

export { actorKey, actors, characterTable, libraryQuery, validBirthday };
