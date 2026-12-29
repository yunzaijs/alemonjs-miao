import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { materialFormat } from '../../src/model/miao/materialFormat.ts';
import { createHash } from 'node:crypto';
const aliases = JSON.parse(readFileSync('src/assets/artworkAliases.json'));
export async function supplements(cache, add) {
  async function get(name, url) {
    const file = join(cache, name + '.png');
    if (!existsSync(file)) {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw Error('缺图 ' + name);
      writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    }
    const data = readFileSync(file);
    if (materialFormat(data, false) !== 'png' || createHash('sha256').update(data).digest('hex') !== aliases.hashes[name])
      throw Error('补充图片变更，请核对 ' + name);
    return file;
  }
  for (const [id, name] of Object.entries(aliases.food))
    add('gs', 'item', name, await get('gs' + id, 'https://gi.yatta.moe/assets/UI/UI_ItemIcon_' + id + '.png'));
  const base = 'https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/icon/relic/135';
  add('sr', 'artifact', aliases.sets[135], await get('srset', base + '.png'));
  for (const [slot, name] of Object.entries(aliases.parts135)) {
    const file = await get('sr' + (slot - 1), base + '_' + (slot - 1) + '.png');
    add('sr', 'part', aliases.sets[135], file, slot);
    add('sr', 'artifact', name, file);
  }
}
