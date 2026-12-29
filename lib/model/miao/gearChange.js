import { parseCone, coneDelta } from './coneChange.js';
import { parseWeapon } from './weaponStage.js';
import { defaultEnemy, damage, weaponBonus } from './damage.js';
import { scoreCharacterArtifacts } from './artisMark.js';
import { getCharacterMeta, FIGHT_PROP_MAP } from './characters.js';
import { slots } from './profileArt.js';

const aliases = {
    gs: ['花,生之花', '羽,毛,羽毛,死之羽', '沙,表,沙漏,时之沙', '杯,杯子,空之杯', '头,冠,理之冠,礼冠,帽,帽子'],
    sr: ['头,头部,帽子', '手,手部,手套', '衣服,躯干,衣', '脚,脚部,鞋,鞋子', '球,位面球', '绳,连结绳,连接绳']
};
const fields = {
    HP: 'hp',
    ATTACK: 'atk',
    DEFENSE: 'def',
    CRITICAL: 'cpct',
    CRITICAL_HURT: 'cdmg',
    ELEMENT_MASTERY: 'mastery',
    CHARGE_EFFICIENCY: 'recharge',
    HEAL_ADD: 'heal',
    PHYSICAL_ADD_HURT: 'phyDmg',
    FIRE_ADD_HURT: 'pyroDmg',
    WATER_ADD_HURT: 'hydroDmg',
    ICE_ADD_HURT: 'cryoDmg',
    WIND_ADD_HURT: 'anemoDmg',
    ROCK_ADD_HURT: 'geoDmg',
    ELEC_ADD_HURT: 'electroDmg',
    GRASS_ADD_HURT: 'dendroDmg'
};
function stats(a) {
    return [{ key: a.mainKey, name: a.mainName, value: a.mainValue }, ...a.subStats];
}
function find(avatars, input) {
    const hits = avatars.filter(a => a.name === input || a.abbr === input);
    return hits.length === 1 ? hits[0] : undefined;
}
function simulateGear(game, avatars, target, changes, enemy = defaultEnemy, custom = []) {
    const actor = find(avatars, target);
    if (!actor?.combat) {
        return '请确认目标角色与完整战斗属性都在当前展示柜中。';
    }
    const selected = new Map();
    let candidate;
    for (const part of changes.split(/(?<!等价交)换/)) {
        const token = part.trim();
        const option = game === 'gs' ? parseWeapon(token, actor, custom) : parseCone(token, actor, custom);
        if (typeof option === 'string') {
            return option;
        }
        if (option) {
            if (candidate || selected.has(0)) {
                return '同一部位只能替换一次。';
            }
            candidate = option;
            continue;
        }
        const source = avatars
            .flatMap(a => [a.name, a.abbr])
            .filter(n => n && token.startsWith(n))
            .sort((a, b) => b.length - a.length)[0];
        const donor = source && find(avatars, source);
        if (!donor || donor.id === actor.id) {
            return game === 'sr' ? '请指定同柜角色和部位，或使用 /星铁希儿换满叠星海巡航。' : '请指定同一展示柜中的另一名角色，例如 /原神胡桃换香菱花+羽。';
        }
        const input = token.slice(source.length).trim().replace(/^的/, '');
        for (const slot of input.split(/\s*[+＋、]\s*/)) {
            const pos = aliases[game].findIndex(s => s.split(',').includes(slot)) + 1;
            const indexes = slot === (game === 'gs' ? '圣遗物' : '遗器') ? slots[game].map((_, i) => i + 1) : pos ? [pos] : slot === (game === 'gs' ? '武器' : '光锥') ? [0] : [];
            if (!indexes.length) {
                return '无法识别装备部位，请指定 ' + slots[game].join('、') + (game === 'gs' ? ' 或武器。' : ' 或光锥。');
            }
            for (const index of indexes) {
                if (selected.has(index) || (index === 0 && candidate)) {
                    return '同一部位只能替换一次。';
                }
                selected.set(index, donor);
            }
        }
    }
    return calculateGear(game, actor, selected, candidate, enemy);
}
function calculateGear(game, actor, selected, candidate, enemy = defaultEnemy) {
    const old = actor.combat;
    if (!old) {
        return '缺少战斗属性。';
    }
    const combat = { ...old };
    const after = { ...actor, combat, artifacts: [...(actor.artifacts ?? [])] };
    const swaps = [];
    const delta = new Map();
    const names = new Map();
    const percent = new Set();
    function collect(lines, sign) {
        for (const row of lines) {
            const prop = row.key.replace(/^FIGHT_PROP_/, '');
            const key = game === 'gs' ? fields[prop.replace(/_PERCENT$/, '')] : row.key;
            const value = Number.parseFloat(row.value);
            if (!key || !Number.isFinite(value)) {
                return false;
            }
            const ratio = row.value.endsWith('%');
            const scalar = ratio && ['hp', 'atk', 'def', 'spd'].includes(key);
            const base = scalar ? combat[key + 'Base'] : 1;
            if (!Number.isFinite(base)) {
                return false;
            }
            if (ratio && !scalar) {
                percent.add(key);
            }
            names.set(key, row.name);
            delta.set(key, (delta.get(key) ?? 0) + (sign * value * base) / (ratio ? 100 : 1));
        }
        return true;
    }
    const weapon = selected.get(0);
    if (game === 'sr' && (weapon || candidate)) {
        const right = candidate ?? weapon?.weapon;
        const cone = coneDelta(actor, right);
        if (typeof cone === 'string') {
            return cone;
        }
        Object.assign(combat, cone.combat);
        if (!collect(cone.lines, 1)) {
            return '光锥属性缺失。';
        }
        after.weapon = right;
        swaps.push({ slot: '光锥', source: weapon?.name ?? '图鉴', before: cone.before, after: cone.after });
    }
    else if (weapon || candidate) {
        const type = getCharacterMeta(actor.id).weaponType;
        if (!type || (weapon && type !== getCharacterMeta(weapon.id).weaponType)) {
            return '武器类型不一致，无法替换。';
        }
        const left = actor.weapon, right = candidate ?? weapon?.weapon;
        const base = (a) => Number(a?.stats?.find(s => s.key === 'FIGHT_PROP_BASE_ATTACK')?.value);
        const diff = base(right) - base(left);
        if (!left?.stats || !right?.stats || !Number.isFinite(diff) || !combat.atkBase) {
            return '武器基础攻击或副属性未公开，无法进行武器模拟。';
        }
        combat.atkBase += diff;
        const secondary = (a) => a.filter(s => s.key !== 'FIGHT_PROP_BASE_ATTACK');
        const oldStats = secondary(left.stats);
        const currentBonus = [...oldStats, ...after.artifacts.flatMap(stats)]
            .filter(s => s.key === 'FIGHT_PROP_ATTACK_PERCENT')
            .reduce((n, s) => n + Number.parseFloat(s.value) / 100, 0);
        if (!Number.isFinite(currentBonus)) {
            return '攻击力百分比词条缺失，无法换算武器基础攻击。';
        }
        delta.set('atk', diff * (1 + currentBonus));
        if (!collect(oldStats, -1) || !collect(secondary(right.stats), 1)) {
            return '武器属性不完整，无法计算变化。';
        }
        after.weapon = right;
        swaps.push({
            slot: '武器',
            source: weapon?.name ?? '图鉴',
            before: left.name + ' Lv.' + left.level + ' · 精' + left.affix,
            after: right.name + ' Lv.' + right.level + ('ascended' in right && right.ascended ? '+' : '') + ' · 精' + right.affix
        });
    }
    for (const [pos, donor] of selected) {
        if (!pos) {
            continue;
        }
        const slot = slots[game][pos - 1];
        const index = after.artifacts.findIndex(a => a.pos === pos);
        const left = after.artifacts[index], right = donor.artifacts?.find(a => a.pos === pos);
        if (!left || !right) {
            return slot + ' 数据不完整，请检查两名角色的公开装备。';
        }
        if (!collect(stats(left), -1) || !collect(stats(right), 1)) {
            return slot + ' 缺少可计算的词条或基础值。';
        }
        after.artifacts[index] = right;
        const describe = (a, b) => {
            const diff = a.subStats.filter(s => !b.subStats.some(x => x.key === s.key && x.value === s.value)).map(s => s.name + s.value);
            return [a.setName + ' +' + a.level, a.mainName + a.mainValue, ...diff].join(' · ');
        };
        swaps.push({ slot, source: donor.name, before: describe(left, right), after: describe(right, left) });
    }
    const metrics = [];
    for (const [key, n] of delta) {
        if (Math.abs(n) < 1e-6) {
            continue;
        }
        const before = old[key] ?? 0;
        combat[key] = before + n;
        const fmt = (v) => (percent.has(key) ? (100 * v).toFixed(1) + '%' : v.toFixed(1));
        const name = game === 'gs' ? Object.values(FIGHT_PROP_MAP).find(x => x.key === key)?.name : names.get(key);
        metrics.push({ name: name ?? key, before: fmt(before), after: fmt(combat[key]), delta: (n > 0 ? '+' : '') + fmt(n) });
    }
    const first = damage(game, actor, '', '', [], enemy), last = damage(game, after, '', '', [], enemy);
    const hits = typeof first === 'string' || typeof last === 'string'
        ? []
        : first.rows.flatMap(r => {
            const next = last.rows.find(v => v.title === r.title && v.slot === r.slot);
            return next ? [{ name: r.title, before: r.expected, after: next.expected }] : [];
        });
    return {
        game,
        level: game === 'sr' ? 80 : enemy,
        name: actor.name,
        rarity: actor.rarity,
        swaps,
        passive: candidate || weapon
            ? game === 'sr'
                ? '按基础属性和已收录常驻词条估算，未计入战斗触发和额外增伤。'
                : weaponBonus(after.weapon).description || '未计入新武器被动，仅比较基础攻击和副属性。'
            : '',
        metrics,
        hits,
        score: [actor, after].map(x => scoreCharacterArtifacts(x).totalMark)
    };
}

export { calculateGear, simulateGear };
