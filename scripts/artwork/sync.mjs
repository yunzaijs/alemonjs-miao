import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
for (const name of ['MIAO_BUILD_CACHE', 'MIAO_REFERENCE', 'MIAO_BUNDLES']) {
  if (!process.env[name]) throw Error('缺少 ' + name);
  process.env[name] = resolve(process.env[name]);
}
if (!Number.isSafeInteger(Number(process.argv[2])) || Number(process.argv[2]) < 2) throw Error('请指定版本号，例如 yarn artwork:build 3');
if (!existsSync(process.env.MIAO_REFERENCE + '/meta-gs')) throw Error('请指定 miao-plugin/resources 参考目录');
if (existsSync(process.env.MIAO_BUILD_CACHE) && process.env.MIAO_BUILD_CACHE === process.env.MIAO_BUNDLES) throw Error('缓存和输出目录不能相同');
for (const step of ['fetch', 'skills', 'zzz', 'extras', 'thumbs', 'collect', 'build']) {
  console.log('素材处理', step);
  await import('./' + step + '.mjs');
}
