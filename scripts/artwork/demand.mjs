import { SR_FACE, GS_FACE } from '../../src/assets/character/index.ts';
import { SR_CHARACTER_DATA, trailblazerForms } from '../../src/assets/sr/character/index.ts';
import { GS_CHARACTER_DATA } from '../../src/assets/gs/character/index.ts';
import { srTableName } from '../../src/model/miao/srNames.ts';
import { artKey } from '../../src/model/miao/artworkKeys.ts';
import items from '../../src/assets/sr/items/index.ts';
import { readFileSync } from 'node:fs';
const json = file => JSON.parse(readFileSync('src/assets/' + file + '.json'));
export function demand() {
  const rows = new Map();
  const add = (game, type, name, detail = '', legacy = '') => {
    if (name) rows.set(artKey(game, type, name, detail), { game, type, name, detail, legacy });
  };
  for (const name of new Set([...GS_FACE, ...Object.keys(GS_CHARACTER_DATA)])) {
    const c = GS_CHARACTER_DATA[name];
    add('gs', 'face', name, '', 'face/' + name + '.webp');
    for (const t of [...Object.values(c?.talent ?? {}), ...(c?.passive ?? [])]) if (t.name) add('gs', 'talent', name, t.name);
    for (const t of Object.values(c?.cons ?? {})) if (t.name) add('gs', 'cons', name, t.name);
    for (const m of Object.values(c?.materials ?? {})) add('gs', 'item', m);
  }
  const costs = json('sr/trainingCosts');
  for (const name of new Set([...SR_FACE, ...Object.keys(costs), ...Object.keys(json('sr/atlas'))])) {
    const c = trailblazerForms[name] ?? SR_CHARACTER_DATA[name] ?? SR_CHARACTER_DATA[srTableName(name).replace(/Pro$/, '')];
    add('sr', 'face', name, '', 'face/' + name + '.webp');
    for (const t of Object.values(c?.skillsData ?? {})) if (t.type_text !== 'dev_连携' && t.name) add('sr', 'talent', name, t.name, t.icon);
    for (const t of c?.eidolons ?? []) if (t.name) add('sr', 'cons', name, t.name, t.icon);
    const ids = [...Object.keys(c?.unlockCosts ?? {}), ...(c?.materials ?? []).flat().map(x => x.id), ...(costs[name] ?? []).flat().map(x => x[0])];
    for (const id of ids) if (id != 2) add('sr', 'item', items[id]?.name ?? '#' + id, '', items[id]?.icon);
  }
  for (const g of ['gs', 'sr']) for (const w of json(g === 'gs' ? 'gs/weapons' : 'sr/cones')) add(g, 'weapon', w.name);
  return rows;
}
