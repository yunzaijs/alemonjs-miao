// 在独立素材分支的工作目录中生成清单。不要把 .git 或其他目录当作素材。
import { facePattern, iconPattern, materialFormat } from '../src/model/miao/materialFormat.ts';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const [key, versionText, folder] = process.argv.slice(2);
const version = Number(versionText);
if (!['gs', 'sr', 'icons'].includes(key) || !Number.isSafeInteger(version) || version < 2 || !folder)
  throw Error('用法 node --import tsx scripts/material-manifest.mjs gs|sr|icons 版本号 素材分支目录');
const root = resolve(folder);
const manifest = join(root, 'materials.json');
const previous = await readFile(manifest, 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
if (previous) {
  const old = JSON.parse(previous);
  if (old.key !== key || old.version >= version) throw Error('请核对包名并递增版本号');
}
const paths = [];
for (const dir of key === 'icons' ? ['icon/item', 'icon/skill'] : ['face']) {
  for (const file of await readdir(join(root, dir), { withFileTypes: true })) {
    if (file.name.startsWith('.')) continue;
    if (!file.isFile() || !(key === 'icons' ? iconPattern : facePattern).test(dir + '/' + file.name)) throw Error('不支持的素材 ' + file.name);
    paths.push(dir + '/' + file.name);
  }
}
if (!paths.length || paths.length > 20000) throw Error('素材数量异常');
const hash = createHash('sha256');
let bytes = 0;
for (const path of paths.sort()) {
  const data = await readFile(join(root, path));
  const image = materialFormat(data, key === 'icons');
  bytes += data.length;
  if (!image || bytes > 256 * 1024 * 1024) throw Error('素材格式或大小异常 ' + path);
  hash.update(path + '\0').update(data);
}
const info = { key, version, count: paths.length, size: (bytes / 1048576).toFixed(1), digest: hash.digest('hex') };
await writeFile(manifest, JSON.stringify(info, null, 2) + '\n');
console.log(manifest, info.count, info.size + ' MiB');
