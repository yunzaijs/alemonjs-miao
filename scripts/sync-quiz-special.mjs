// Read the extracted npm package as data only. No runtime dependency on genshin-db.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (pkg.name !== 'genshin-db' || pkg.license !== 'MIT') throw Error('Expected genshin-db MIT');
const { data } = JSON.parse(readFileSync(join(root, 'src/min/data.min.json'), 'utf8'));
const langs = [
  'ChineseSimplified',
  'English',
  'Japanese',
  'Korean',
  'Russian',
  'ChineseTraditional',
  'German',
  'Spanish',
  'French',
  'Indonesian',
  'Portuguese',
  'Thai',
  'Vietnamese'
];
const cn = data.ChineseSimplified;
const foods = new Map(
  Object.values(cn.foods)
    .filter(x => x.foodtype === 'SPECIALTY' && x.characterId)
    .map(x => [x.characterId, x])
);
const rows = [];
for (const [key, r] of Object.entries(cn.characters)) {
  const names = langs.map(lang => data[lang].characters[key]).map(x => (x?.id === r.id ? x.name : ''));
  if (!names.every(Boolean) || Object.values(cn.characters).filter(x => x.name === r.name).length !== 1) continue;
  const dish = foods.get(r.id);
  rows.push({ names, dish: dish?.name ?? '', base: dish?.baseDishName ?? '' });
}
if (rows.length < 110 || rows.filter(x => x.dish && x.base).length < 100) throw Error('Incomplete data');
const dir = new URL('../src/assets/character/', import.meta.url);
writeFileSync(new URL('quizSpecial.json', dir), JSON.stringify({ source: pkg.name + '@' + pkg.version, langs, rows }) + '\n');
writeFileSync(new URL('quizSpecial.LICENSE', dir), readFileSync(join(root, 'LICENSE'), 'utf8').replaceAll('\r', ''));
console.log(rows.length, rows.filter(x => x.dish).length);
