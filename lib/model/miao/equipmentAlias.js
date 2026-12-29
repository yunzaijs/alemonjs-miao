import aliases from '../../assets/character/equipmentAliases.json.js';
import weapons from '../../assets/gs/weapons.json.js';
import cones from '../../assets/sr/cones.json.js';
import { findAliases, customAliases, scopeKey } from './roleAlias.js';

const fold = (text) => text.normalize('NFKC').trim().toLowerCase();
const names = { gs: weapons.map(x => x.name), sr: cones.map(x => x.name) };
function build(game) {
    const index = new Map();
    const canonical = new Map();
    const entries = new Map(Object.entries(aliases[game]));
    if (game === 'gs') {
        entries.set('若水', [...(entries.get('若水') ?? []), '若水弓']);
    }
    for (const name of [...names[game], ...entries.keys()]) {
        canonical.set(fold(name), name);
        if (name.includes('「')) {
            add(name.replace(/[「」]/g, ''), name);
        }
    }
    function add(word, name) {
        const key = fold(word);
        if (!index.has(key)) {
            index.set(key, new Set());
        }
        index.get(key)?.add(name);
    }
    for (const [name, words] of entries) {
        for (const word of words) {
            add(word, name);
            if (word.endsWith('专武')) {
                const person = findAliases(word.slice(0, -2), game, [])[0];
                if (person) {
                    add(person.name + '专武', name);
                }
            }
        }
    }
    return { index, entries, canonical };
}
const tables = { gs: build('gs'), sr: build('sr') };
function equipmentNames(game, input, owner = '', custom = []) {
    const { canonical, index } = tables[game];
    const exact = canonical.get(fold(input));
    if (exact) {
        return [exact];
    }
    const direct = index.get(fold(input));
    if (direct) {
        return [...direct];
    }
    if (input.endsWith('专武')) {
        const raw = input.slice(0, -2).trim() || owner;
        const person = findAliases(raw, game, custom)[0]?.name ?? raw;
        for (const role of [person, person.replace(/Pro$/i, '')]) {
            const found = index.get(fold(role + '专武'));
            if (found) {
                return [...found];
            }
        }
    }
    return [];
}
function equipmentAliasRows(game, term, custom = []) {
    const { entries } = tables[game];
    const hits = equipmentNames(game, term, '', custom);
    const target = hits.length ? hits : term ? equipmentNames(game, term + '专武', '', custom) : [];
    const list = target.length ? target : [...entries].filter(([name, words]) => [name, ...words].some(x => fold(x).includes(fold(term)))).map(([name]) => name);
    return list.map(name => ({
        name,
        words: entries.get(name) ?? [],
        icon: '',
        available: names[game].includes(name)
    }));
}
function signatureAliases(event, text) {
    return text.includes('专武') ? customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '')).catch(() => []) : [];
}

export { equipmentAliasRows, equipmentNames, signatureAliases };
