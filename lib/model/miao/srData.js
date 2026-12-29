import { srTableName } from './srNames.js';
import { trailblazerForms, SR_CHARACTER_DATA } from '../../assets/sr/character/index.js';
import { resolveIcon } from './materials.js';
import { PATH_ICONS, ELEMENT_ICONS } from '../../assets/sr/img/index.js';
import items from '../../assets/sr/items/index.js';

const BASE_ATTR_NAMES = {
    atk: '攻击力',
    hp: '生命值',
    def: '防御力',
    speed: '速度',
    cpct: '暴击率',
    cdmg: '暴击伤害',
    aggro: '嘲讽'
};
function rawSrCharacter(name) {
    if (Object.hasOwn(trailblazerForms, name)) {
        return trailblazerForms[name];
    }
    return SR_CHARACTER_DATA[name] ?? SR_CHARACTER_DATA[srTableName(name).replace(/Pro$/, '')];
}
function loadSrCharacter(name) {
    const raw = rawSrCharacter(name);
    if (!raw) {
        return null;
    }
    const resource = String(raw.id) === '1511' ? '愿力' : String(raw.id) === '1506' ? '隐藏分' : '能量';
    const baseAttr = [{ key: 'sp', name: resource, num: raw.sp ?? 0 }];
    if (raw.baseAttr) {
        for (const [key, val] of Object.entries(raw.baseAttr)) {
            baseAttr.push({
                key,
                name: BASE_ATTR_NAMES[key] ?? key,
                num: Math.floor(Number(val))
            });
        }
    }
    const skills = [];
    if (raw.skillsData && typeof raw.skillsData === 'object') {
        for (const [, val] of Object.entries(raw.skillsData)) {
            const sd = val;
            if (sd.type_text === 'dev_连携') {
                continue;
            }
            skills.push({
                id: sd.id,
                name: sd.name,
                type_text: sd.type_text ?? '',
                simple_desc: typeof sd.simple_desc === 'string' && sd.simple_desc.trim() ? sd.simple_desc : (sd.desc ?? ''),
                max_level: sd.max_level ?? 1,
                icon: resolveIcon(sd.icon ?? '')
            });
        }
    }
    const eidolons = [];
    if (Array.isArray(raw.eidolons)) {
        for (const e of raw.eidolons) {
            eidolons.push({
                id: e.id,
                name: e.name,
                effect: e.effect ?? '',
                icon: resolveIcon(e.icon ?? '')
            });
        }
    }
    const materialMap = new Map();
    if (Array.isArray(raw.materials)) {
        for (const group of raw.materials) {
            if (!Array.isArray(group)) {
                continue;
            }
            for (const m of group) {
                const existing = materialMap.get(String(m.id));
                if (existing) {
                    existing.num += m.num;
                }
                else {
                    materialMap.set(String(m.id), { num: m.num });
                }
            }
        }
    }
    const materials = [];
    for (const [id, { num }] of materialMap) {
        const item = items[id];
        if (!item) {
            continue;
        }
        materials.push({
            id,
            name: item.name,
            num,
            rarity: item.rarity ?? 3,
            icon: resolveIcon(item.icon ?? '')
        });
    }
    materials.sort((a, b) => b.rarity - a.rarity);
    return {
        id: raw.id ?? '',
        name: raw.name ?? name,
        rarity: raw.rarity ?? 4,
        element: raw.element ?? '',
        path: raw.path ?? '',
        desc: raw.desc ?? '',
        sp: raw.sp ?? 0,
        cncv: raw.cncv ?? '',
        jpcv: raw.jpcv ?? '',
        portrait: '',
        baseAttr,
        skills,
        eidolons,
        materials
    };
}
function srElementIcon(element) {
    return ELEMENT_ICONS[element] ?? '';
}
function srPathIcon(pathName) {
    return PATH_ICONS[pathName] ?? '';
}

export { loadSrCharacter, rawSrCharacter, srElementIcon, srPathIcon };
