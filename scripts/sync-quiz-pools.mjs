import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
// miao-plugin (MIT). Read literal data only, never import or execute plugin code.
const data = { gs: [], sr: [] };
for (const [game, file] of [
  ['gs', 'meta-gs/info/pool.js'],
  ['sr', 'meta-sr/info/index.js']
]) {
  const text = readFileSync(join(process.argv[2], 'resources', file), 'utf8').split(/export const poolDetail(?:Sr)? = \[/)[1];
  const parts = text.split('export const mixPoolDetail');
  if (parts.length !== (game === 'gs' ? 2 : 1)) throw Error('Unexpected archive sections');
  for (const [section, part] of parts.entries()) {
    for (const row of part.split(/\},\s*\{/)) {
      const read = key => new RegExp(key + ":\\s*'([^']+)'").exec(row)?.[1];
      const version = read('version'),
        half = read('half'),
        from = read('from'),
        to = read('to');
      if (
        !/^\d+\.\d+$/.test(version) ||
        !['上半', '下半', '中场'].includes(half) ||
        ![from, to].every(x => /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(x) && Number.isFinite(Date.parse(x.replace(' ', 'T') + '+08:00'))) ||
        from >= to
      )
        throw Error([game, version, half, from, to].join(' '));
      const item = { version, half, from, to, mix: section === 1 };
      for (const field of ['char5', 'char4', 'weapon5', 'weapon4']) {
        const names = new RegExp(field + ':\\s*\\[([^\\]]*)\\]').exec(row)?.[1];
        if (names === undefined || names.replace(/'[^']*'|[\s,]/g, '')) throw Error(field + ' ' + version);
        item[field] = [...new Set([...names.matchAll(/'([^']+)'/g)].map(m => m[1].trim()).filter(Boolean))];
      }
      data[game].push(item);
    }
  }
  if (data[game].length < (game === 'gs' ? 118 : 65)) throw Error('Incomplete pool data');
  data[game].sort((a, b) => b.from.localeCompare(a.from));
  console.log(game, data[game].length);
}
writeFileSync(new URL('../src/assets/character/poolHistory.json', import.meta.url), JSON.stringify(data) + '\n');
