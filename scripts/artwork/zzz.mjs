import { image, cache, mapLimit } from './wiki.mjs';
import { writeFile } from 'node:fs/promises';
const root = 'https://static.nanoka.cc/';
const version = (await (await fetch(root + 'manifest.json', { signal: AbortSignal.timeout(10000) })).json()).zzz.latest;
if (!/^\d+\.\d+\.\d+\+\d+$/.test(version)) throw Error('资料版本异常');
const entries = [];
for (const [kind, table] of Object.entries({ face: 'character', weapon: 'weapon', artifact: 'equipment', buddy: 'bangboo' })) {
  const index = await (await fetch(root + 'zzz/' + version + '/' + table + '.json', { signal: AbortSignal.timeout(10000) })).json();
  for (const [id, x] of Object.entries(index)) {
    const name = x.zh?.name ?? x.zh;
    if (!name || !/^\d+$/.test(id)) continue;
    const icon = x.icon
      .split('/')
      .pop()
      .replace(/\.png$/, '');
    function add(type, file) {
      entries.push({ type, id, name, url: root + 'assets/zzz/' + file + '.webp' });
    }
    if (kind === 'face') {
      add('face', icon.replace('IconRole', 'IconRoleCrop'));
      add('art', icon);
      for (let i = 1; i <= 3; i++) add('cinema' + i, 'Mindscape_' + id + '_' + i);
    } else add(kind, icon);
  }
}
await writeFile(cache + '/nanoka.json', JSON.stringify(entries));
const fail = [];
await mapLimit(
  entries,
  async x => {
    try {
      await image(x.url);
    } catch {
      fail.push(x);
    }
  },
  5
);
await writeFile(cache + '/nanoka-missing.json', JSON.stringify(fail, null, 2));
console.log(version, entries.length, '扩展图缺失', fail.length);
