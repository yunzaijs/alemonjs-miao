import aliases from '@src/assets/character/equipmentAliases.json';
import weapons from '@src/assets/gs/weapons.json';
import cones from '@src/assets/sr/cones.json';
import { findAliases, customAliases, scopeKey, type Alias, type Game } from './roleAlias.js';

const fold = (text: string) => text.normalize('NFKC').trim().toLowerCase();
const names = { gs: weapons.map(x => x.name), sr: cones.map(x => x.name) };

function build(game: Game) {
  const index = new Map<string, Set<string>>();
  const canonical = new Map<string, string>();
  const entries = new Map<string, string[]>(Object.entries(aliases[game]));

  if (game === 'gs') {
    entries.set('若水', [...(entries.get('若水') ?? []), '若水弓']);
  }
  for (const name of [...names[game], ...entries.keys()]) {
    canonical.set(fold(name), name);
    if (name.includes('「')) {
      add(name.replace(/[「」]/g, ''), name);
    }
  }
  function add(word: string, name: string) {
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

export function equipmentNames(game: Game, input: string, owner = '', custom: Alias[] = []) {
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
export function equipmentAliasRows(game: Game, term: string, custom: Alias[] = []) {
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
export function signatureAliases(event: { Platform: string; BotId?: string; Target?: { BotId?: string } }, text: string) {
  return text.includes('专武') ? customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '')).catch(() => []) : [];
}
