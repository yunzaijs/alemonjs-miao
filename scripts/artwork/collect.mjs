import { supplements } from './supplements.mjs';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { library, artKey } from '../../src/model/miao/artworkKeys.ts';
import { demand } from './demand.mjs';
import { cache, source, catalog, channels, hash } from './wiki.mjs';
const base = process.env.MIAO_REFERENCE;
const json = p => JSON.parse(readFileSync(p));
const files = dir =>
  readdirSync(dir, { recursive: true })
    .map(p => join(dir, p))
    .filter(p => /\.(webp|png|jpe?g|gif)$/i.test(p));
function remote(url) {
  if (!url) return;
  const thumb = join(cache, hash(url + '?x-oss-process=image/resize,w_240/format,webp') + '.bin');
  return existsSync(thumb) ? thumb : join(cache, hash(url) + '.bin');
}
const entries = new Map();
const expected = new Set();
function add(game, type, name, file, detail = '', required = false) {
  if (!name) return;
  const id = artKey(game, type, name, detail);
  if (required) expected.add(id);
  if (!file || !existsSync(file)) return;
  entries.set(id, { key: library(game, type), file });
}
for (const game of ['gs', 'sr', 'zzz']) {
  for (const [type, ch] of Object.entries(channels[game])) {
    if (game !== 'zzz' && type === 'artifact') continue;
    for (const x of await catalog(game, type)) {
      const file = remote(source(x, ch));
      add(game, type, x.title, file, '', true);
    }
  }
  if (game === 'zzz') continue;
  const root = join(base, 'meta-' + game);
  for (const f of files(root + '/weapon').filter(p => p.endsWith('/icon.webp'))) {
    const folder = dirname(f);
    const info = existsSync(folder + '/data.json') ? json(folder + '/data.json') : {};
    for (const name of [basename(folder), info.name, info.id && '#' + info.id]) {
      add(game, 'weapon', name, f);
      add(
        game,
        'weaponArt',
        name,
        [11422, 14512].includes(+info.id) ? join(cache, info.id + '.png') : folder + (game === 'gs' ? '/gacha.webp' : '/splash.webp')
      );
    }
  }
  for (const f of files(root + '/material')) add(game, 'item', basename(f, '.webp'), f);
  for (const v of Object.values(json(root + '/artifact/data.json'))) {
    const part = i => (game === 'gs' ? join(root, 'artifact/imgs', v.name, i + '.webp') : join(root, 'artifact', v.name, 'arti-' + i + '.webp'));
    add(game, 'artifact', v.name, part(game === 'gs' ? Object.keys(v.idxs)[0] : 0), '', true);
    for (const [i, t] of Object.entries(v.idxs)) {
      add(game, 'part', v.name, part(i), i, true);
      add(game, 'artifact', t.name, part(i));
    }
  }
  for (const n of readdirSync(root + '/character')) {
    const folder = join(root, 'character', n, 'imgs');
    for (const [type, img] of Object.entries({ face: 'face', art: 'splash', card: game === 'gs' ? 'card' : 'preview', gacha: 'gacha' }))
      add(game, type, n, join(folder, img + '.webp'));
  }
  const list = json(join(cache, game + '-skills.json'));
  for (const x of list)
    for (const type of ['talent', 'cons'])
      for (const [title, url] of x[type] ?? []) {
        if (!title || title.includes('未公开')) continue;
        if (title.length > 100) continue;
        for (const t of title.split(/[|/]/).filter(Boolean)) add(game, type, x.name, remote(url), t);
      }
}
for (const x of json(cache + '/nanoka.json')) {
  const f = remote(x.url);
  add('zzz', x.type, '#' + x.id, f);
  add('zzz', x.type, x.name, f);
}
for (const f of files(join(base, 'meta-sr/public'))) add('sr', 'ui', basename(f, '.webp'), f);
const common = join(base, '../../ZZZ-Plugin/resources/common/images');
for (const [sub, type] of [
  ['skills', 'button'],
  ['property', 'property'],
  ['rating', 'ui']
]) {
  for (const f of files(join(common, sub))) add('zzz', type, basename(f).split('.')[0], f, '', true);
}
for (const row of demand().values()) {
  const { game, type, name, detail } = row;
  if (type !== 'talent' && type !== 'cons') continue;
  const folder = join(base, 'meta-' + game, 'character', name);
  const info = folder + '/data.json';
  if (!existsSync(info)) continue;
  const c = json(info);
  if (game === 'sr' && type === 'talent' && !entries.has(artKey(game, type, name, detail))) {
    const skill = Object.entries(c.talent ?? {}).find(([, v]) => v.name === detail)?.[0];
    if (skill) {
      const icon = folder + '/imgs/talent-' + skill + '.webp';
      if (existsSync(icon)) add(game, type, name, icon, detail);
      else if (name === '姬子•启行' && ['t3', 't4'].includes(skill)) add(game, type, name, folder + '/imgs/talent-t.webp', detail);
    }
  }
  if (game === 'gs') {
    if (['欧洛伦', '茜特菈莉'].includes(name) && detail.includes('特殊跳跃')) add(game, type, name, folder + '/icons/passive-4.webp', detail);
    const ix = (c.passive ?? []).findIndex(v => v.name === detail);
    if (ix >= 0) add(game, type, name, folder + '/icons/passive-' + ix + '.webp', detail);
    if (type === 'cons')
      for (const [i, t] of Object.entries(c.cons ?? {})) if (t.name === detail) add(game, type, name, folder + '/icons/cons-' + i + '.webp', detail);
  }
}

const need = demand();
for (const [id, row] of need) {
  const { name, type, game, detail } = row;
  if (entries.has(id)) continue;
  if (game === 'sr' && ['cons', 'talent'].includes(type)) {
    const normal = name
      .replace(/Pro$/, '')
      .replace(/^(星|穹)·/, '开拓者·')
      .replace('三月七·巡猎', '仙舟三月七');
    const found = entries.get(artKey(game, type, normal, detail));
    if (found) entries.set(id, found);
  }
}
for (const [id, { name, game, type, detail }] of need) {
  if (entries.has(id)) continue;
  const alt = detail === '戒惩轰击' ? '惩戒轰击' : detail;
  const from = entries.get(artKey(game, type, name === '奇偶·男性' ? '奇偶·女性' : name, alt));
  if (from) entries.set(id, from);
}
// 历史分包中的专用变体图标优先于通用行迹图标。
for (const [id, row] of need) {
  if (entries.has(id) || !/^icon\/(skill|item)\/\w+\.png$/.test(row.legacy)) continue;
  const file = join(cache, hash(row.legacy) + '.bin');
  if (!existsSync(file)) writeFileSync(file, execFileSync('git', ['show', 'materials:' + row.legacy]));
  add(row.game, row.type, row.name, file, row.detail);
}
await supplements(cache, add);
const missing = [...need].filter(([id, row]) => !entries.has(id)).map(([id]) => id);
const wikiMiss = [...expected].filter(k => !entries.has(k));
const summary = {};
for (const [id, x] of entries) {
  const p = (summary[x.key] ??= new Set());
  p.add(x.file);
}
console.log('unmapped', missing.length, 'source missing', wikiMiss.length);
for (const [key, paths] of Object.entries(summary)) console.log(key, paths.size, Math.round([...paths].reduce((a, p) => a + statSync(p).size, 0) / 1048576));
writeFileSync(join(cache, 'missing.json'), JSON.stringify({ missing, wikiMiss }, null, 2));
writeFileSync(join(cache, 'assets.json'), JSON.stringify(Object.fromEntries(entries)));
