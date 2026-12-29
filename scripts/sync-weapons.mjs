// Regenerate from a local miao-plugin checkout. Read only numeric JSON fields and names.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
if (!root) throw Error('node scripts/sync-weapons.mjs /path/to/miao-plugin');
const rows = [];
const curves = {};
const domains = {};
for (const [kind, type] of Object.entries({ sword: '单手剑', claymore: '双手剑', polearm: '长柄武器', bow: '弓', catalyst: '法器' })) {
  const folder = join(root, 'resources/meta-gs/weapon', kind);
  for (const dir of readdirSync(folder, { withFileTypes: true }).filter(d => d.isDirectory())) {
    const w = JSON.parse(readFileSync(join(folder, dir.name, 'data.json'), 'utf8'));
    w.id = Number(w.id);
    const { atk, bonusKey, bonusData } = w.attr;
    const level = Math.max(...Object.keys(atk).map(Number).filter(Number.isFinite));
    const bonus = bonusKey ? bonusData[level] : 0;
    if (!w.name || !atk[level] || !Number.isFinite(bonus) || !Number.isInteger(w.id)) throw Error(dir.name);
    curves[w.id] = Object.fromEntries(Object.entries(atk).map(([stage, value]) => {
      const secondary = bonusKey ? bonusData[stage] : 0;
      if (!Number.isFinite(value) || !Number.isFinite(secondary)) throw Error(dir.name + ' ' + stage);
      return [stage, [value, secondary]];
    }));
    if (w.materials?.weapon) domains[w.name] = w.materials.weapon;
    rows.push({ id: w.id, name: w.name, type, star: w.star, level, atk: atk[level], key: bonusKey || '', bonus, refinable: !!w.affixData?.datas?.[0]?.[4] });
  }
}
if (new Set(rows.map(x => x.id)).size !== rows.length || !rows.length) throw Error('Invalid weapon IDs');
rows.sort((a, b) => a.id - b.id);
const out = new URL('../src/assets/gs/weapons.json', import.meta.url);
writeFileSync(out, '[\n' + rows.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n');
writeFileSync(new URL('weaponDomains.json', out), JSON.stringify(domains, null, 2) + '\n');
writeFileSync(new URL('weaponStages.json', out), JSON.stringify(curves) + '\n');
writeFileSync(new URL('weapons.LICENSE', out), readFileSync(join(root, 'LICENSE'), 'utf8').replace(/\r\n/g, '\n').trim() + '\n');
console.log(rows.length, rows.filter(w => w.refinable).length);
