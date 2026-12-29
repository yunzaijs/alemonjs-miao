import { existsSync, readFileSync, mkdirSync, writeFileSync, copyFileSync, constants } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { libraries } from '../../src/model/miao/artworkKeys.ts';
import { materialFormat, parseCatalog } from '../../src/model/miao/materialFormat.ts';
import { cache, hash } from './wiki.mjs';
const assets = JSON.parse(readFileSync(join(cache, 'assets.json')));
const { missing, wikiMiss } = JSON.parse(readFileSync(join(cache, 'missing.json')));
if (missing.length || wikiMiss.length) throw Error('存在缺项，请检查 missing.json');
const baseline = JSON.parse(readFileSync(new URL('./coverage.json', import.meta.url)));
const version = Number(process.argv[2]);
if (!Number.isSafeInteger(version) || version < 2 || !process.env.MIAO_BUNDLES) throw Error('请指定输出目录 MIAO_BUNDLES 和版本号');
for (const [key, [, slug]] of Object.entries(libraries)) {
  const root = join(process.env.MIAO_BUNDLES, 'materials-' + slug);
  if (existsSync(root)) throw Error('输出目录已存在 ' + root);
  mkdirSync(join(root, 'files'), { recursive: true });
  const rows = {},
    files = new Set();
  let size = 0;
  for (const [id, x] of Object.entries(assets).sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (x.key !== key) continue;
    const data = readFileSync(x.file);
    if (!materialFormat(data, false)) throw Error(id + ' 格式异常 ' + x.file);
    const name = 'files/' + hash(data);
    rows[id] = name;
    if (files.has(name)) continue;
    files.add(name);
    size += data.length;
    copyFileSync(x.file, join(root, name), constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE);
  }
  const index = Buffer.from(JSON.stringify(rows));
  parseCatalog(index);
  writeFileSync(join(root, 'catalog.json'), index);
  const digest = createHash('sha256');
  for (const name of ['catalog.json', ...[...files].sort()]) {
    const data = readFileSync(join(root, name));
    if (name !== 'catalog.json' && name !== 'files/' + hash(data)) throw Error('复制校验失败');
    digest.update(name + '\0').update(data);
  }
  if (size + index.length > 256 * 1024 * 1024) throw Error('素材包过大');
  const info = { key, version, count: files.size, size: (size / 1048576).toFixed(1), digest: digest.digest('hex') };
  const old = baseline[key];
  if (old?.digest === info.digest) info.version = old.version;
  else if (old && old.version >= version) throw Error(key + ' 图片有变化，版本必须高于 ' + old.version);
  writeFileSync(join(root, 'materials.json'), JSON.stringify(info, null, 2) + '\n');
  console.log(key, Object.keys(rows).length, files.size, info.size);
}
