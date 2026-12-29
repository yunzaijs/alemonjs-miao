import { existsSync, statSync, readFileSync } from 'node:fs';
import { cache, hash, image, channels, catalog, mapLimit, source } from './wiki.mjs';
const urls = new Set();
for (const game of Object.keys(channels)) {
  for (const [type, id] of Object.entries(channels[game])) {
    if (game !== 'zzz' && type === 'artifact') continue;
    for (const x of await catalog(game, type)) urls.add(source(x, id));
  }
  if (game !== 'zzz')
    for (const x of JSON.parse(readFileSync(cache + '/' + game + '-skills.json')))
      for (const [, url] of [...(x.talent ?? []), ...(x.cons ?? [])]) urls.add(url);
}
let errors = 0,
  count = 0;
await mapLimit(
  [...urls],
  async url => {
    if (!url || url.includes('?')) return;
    const file = cache + '/' + hash(url) + '.bin';
    if (!existsSync(file) || statSync(file).size < 98304) return;
    count++;
    try {
      await image(url + '?x-oss-process=image/resize,w_240/format,webp');
    } catch {
      errors++;
    }
  },
  6
);
console.log(count, errors);
