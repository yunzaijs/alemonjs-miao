import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { artKey, faceAliases, library, libraries } from '../../src/model/miao/artworkKeys.ts';
import { materialFormat, parseCatalog } from '../../src/model/miao/materialFormat.ts';
import { assignments } from '../../src/model/miao/zzzWeights.ts';
import { demand } from './demand.mjs';

const lock = new URL('./coverage.json', import.meta.url);
const pinnedFile = new URL('../../src/assets/material-manifests.json', import.meta.url);
const pinned = JSON.parse(readFileSync(pinnedFile));
const update = process.argv.includes('--record');
const base = process.env.MIAO_BUNDLES || 'data/alemonjs-miao/bundles';
const checkFiles =
  update || process.argv.includes('--files') || Object.values(libraries).every(([, slug]) => existsSync(join(base, 'materials-' + slug, 'materials.json')));
const snapshot = JSON.parse(existsSync(lock) ? readFileSync(lock) : '{}');
const errors = [];
const result = {};
let count = 0;
const digest = b => createHash('sha256').update(b).digest('hex');
for (const [key, [label, slug]] of Object.entries(libraries)) {
  const dir = join(base, 'materials-' + slug);
  const old = snapshot[key];
  if (
    !update &&
    (!pinned[key] || pinned[key].key !== key || pinned[key].digest !== old?.digest || pinned[key].version !== old?.version || pinned[key].count !== old?.count)
  )
    errors.push(label + ' 内置清单与覆盖记录不一致');
  if (!checkFiles) {
    if (!old) throw Error('缺少覆盖清单 ' + key);
    result[key] = old;
    continue;
  }
  const manifest = JSON.parse(readFileSync(join(dir, 'materials.json')));
  if (update) pinned[key] = manifest;
  const bytes = readFileSync(join(dir, 'catalog.json'));
  const rows = parseCatalog(bytes);
  const paths = [...new Set(Object.values(rows))].sort();
  const hash = createHash('sha256').update('catalog.json\0').update(bytes);
  if (manifest.key !== key || paths.length !== manifest.count) errors.push(label + ' 清单数量或类别错误');
  for (const path of paths) {
    const data = readFileSync(join(dir, path));
    if (!materialFormat(data, false) || path !== 'files/' + digest(data)) errors.push(label + ' 损坏 ' + path);
    hash.update(path + '\0').update(data);
  }
  if (hash.digest('hex') !== manifest.digest) errors.push(label + ' 完整性校验失败');
  if (!Number.isSafeInteger(manifest.version) || manifest.version < 2 || (old && old.digest !== manifest.digest && manifest.version <= old.version))
    errors.push(label + ' 变更图片需提升版本');
  if (!update && (old?.digest !== manifest.digest || old?.version !== manifest.version || old?.count !== paths.length))
    errors.push(label + ' 与记录版本不一致');
  const keys = Object.keys(rows).sort();
  if (old) for (const k of old.keys) if (!Object.hasOwn(rows, k)) errors.push('丢失已有素材 ' + k);
  result[key] = { digest: manifest.digest, count: paths.length, version: manifest.version, keys };
  count += paths.length;
}
const all = new Set();
for (const [pack, x] of Object.entries(result))
  for (const k of x.keys) {
    const [g, t] = k.split('|');
    if (library(g, t) !== pack) errors.push('分包错误 ' + k);
    all.add(k);
  }
const required = new Set(demand().keys());
const relicSets = JSON.parse(readFileSync('src/assets/gs/relicSets.json'));
const aliases = JSON.parse(readFileSync('src/assets/artworkAliases.json'));
for (const name of [...Object.values(aliases.ores), ...Object.values(aliases.food)]) required.add(artKey('gs', 'item', name));
if (existsSync('src/assets/gs/food.json'))
  for (const food of JSON.parse(readFileSync('src/assets/gs/food.json')).foods) for (const item of food.recipe) required.add(artKey('gs', 'item', item.name));
for (const [id, name] of Object.entries(aliases.sets)) {
  required.add(artKey('sr', 'artifact', name));
  for (const pos of Number(id) >= 300 ? [5, 6] : [1, 2, 3, 4]) required.add(artKey('sr', 'part', name, String(pos)));
}
const mappedParts = new Set();
for (const [id, [name, ...slots]] of Object.entries(relicSets)) {
  if (!/^\d+$/.test(id) || slots.length !== 5 || !name) errors.push('圣遗物编号表异常 ' + id);
  slots.forEach((slot, index) => {
    if (slot) mappedParts.add(artKey('gs', 'part', name, String(index + 1)));
  });
}
for (const key of mappedParts) required.add(key);
for (const key of all) if (key.startsWith('gs|part|') && !mappedParts.has(key)) errors.push('Enka 缺少套装映射 ' + key);
for (const id of Object.values(assignments).flat()) required.add(artKey('zzz', 'face', '#' + id));
for (const type of ['basic', 'dodge', 'assist', 'special', 'chain', 'core']) required.add(artKey('zzz', 'button', type));
if (process.argv.includes('--live')) {
  const tmp = mkdtempSync(join(tmpdir(), 'miao-check-'));
  try {
    process.env.MIAO_BUILD_CACHE = tmp;
    const { channels, catalog } = await import('./wiki.mjs');
    for (const [game, types] of Object.entries(channels))
      for (const type of Object.keys(types)) {
        const list = await catalog(game, type);
        for (const row of list) required.add(artKey(game, type, row.title));
      }
    const response = await fetch('https://gi.yatta.moe/api/v2/chs/reliquary', { signal: AbortSignal.timeout(12000), redirect: 'error' });
    if (!response.ok) throw Error('无法获取原神套装编号表');
    const sets = (await response.json()).data.items;
    if (!Object.keys(sets).length) throw Error('套装编号表为空');
    for (const [id, set] of Object.entries(sets)) if (relicSets[id]?.[0] !== set.name) errors.push('Enka 套装编号待同步 ' + id + ' ' + set.name);
    const rail = await fetch('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/cn/relic_sets.json', {
      signal: AbortSignal.timeout(12000),
      redirect: 'error'
    });
    if (!rail.ok) throw Error('星铁套装编号表不可用');
    const railSets = await rail.json();
    if (!Object.keys(railSets).length) throw Error('星铁套装编号表为空');
    for (const [id, set] of Object.entries(railSets)) if (aliases.sets[id] !== set.name) errors.push('星铁套装编号待同步 ' + id + ' ' + set.name);
    const root = 'https://static.nanoka.cc/';
    const read = async path => (await fetch(root + path, { signal: AbortSignal.timeout(10000), redirect: 'error' })).json();
    const version = (await read('manifest.json')).zzz.latest;
    if (!/^\d+\.\d+\.\d+\+\d+$/.test(version)) throw Error('绝区零资料版本无效');
    const agents = await read('zzz/' + version + '/character.json');
    for (const [id, record] of Object.entries(agents)) {
      if (!record.zh || !/^\d+$/.test(id)) continue;
      required.add(artKey('zzz', 'face', faceAliases['#' + id] ?? '#' + id));
      required.add(artKey('zzz', 'art', '#' + id));
      // 当前这三位代理人的影画原图返回 404。新代理人默认检查全部三张。
      if (!['1551', '1671', '1691'].includes(id)) for (let i = 1; i <= 3; i++) required.add(artKey('zzz', 'cinema' + i, '#' + id));
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
for (const [g, type, n] of [
  ['gs', 'part', 309],
  ['sr', 'part', 200]
]) {
  const parts = [...all].filter(k => k.startsWith(g + '|' + type + '|'));
  if (process.env.MIAO_REFERENCE) {
    const sets = JSON.parse(readFileSync(join(process.env.MIAO_REFERENCE, 'meta-' + g, 'artifact/data.json')));
    for (const set of Object.values(sets)) for (const slot of Object.keys(set.idxs)) required.add(artKey(g, type, set.name, slot));
  }
  if (parts.length < n) errors.push(g + ' 装备部件不完整');
}
for (const k of required) if (!all.has(k)) errors.push('缺图 ' + k);
console.log('素材包', Object.keys(result).length, '索引', all.size, '需求', required.size, '检查原图', count, '异常', errors.length);
if (errors.length) {
  console.error(errors.slice(0, 18).join('\n'));
  if (process.env.MIAO_CHECK_REPORT) writeFileSync(process.env.MIAO_CHECK_REPORT, errors.join('\n') + '\n');
  process.exitCode = 1;
} else if (update) {
  writeFileSync(lock, JSON.stringify(result, null, 2) + '\n');
  writeFileSync(pinnedFile, JSON.stringify(pinned, null, 2) + '\n');
}
