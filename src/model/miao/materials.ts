import { facePattern, iconPattern, materialFormat } from './materialFormat.js';
import { createHash } from 'node:crypto';
import fs, { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export const packs = {
  gs: {
    label: '原神头像',
    branch: 'materials-gs',
    revision: '834d334423595d84623d70cbd1071d108ae0ea59',
    count: 117,
    size: '3.3',
    digest: '8ab896d74e2f0b55502ae8835cdf234308d3d0a9b6eb44d42395923fdfc29dbe'
  },
  sr: {
    label: '星铁头像',
    branch: 'materials-sr',
    revision: '1ed1541fc7f66ac02b3f8363c38e1ab0fcd1d77c',
    count: 90,
    size: '3.2',
    digest: '84459ba31925416360717754f391c31c9480641278f565a5a52568dcd2440dbe'
  },
  icons: {
    label: '星铁图标',
    branch: 'materials',
    revision: 'ba05bf18bf9a14b18c6bbfe017af7de82417c245',
    count: 1420,
    size: '23.1',
    digest: 'a436ef7862b86352922e98a403c0da56c5c1eff78befae65d90c70edae726487'
  }
};
export type Pack = keyof typeof packs;
export const keys = Object.keys(packs) as Pack[];
const root = join(process.cwd(), 'data', 'alemonjs-miao', 'materials');

const repository = 'https://github.com/yunzaijs/alemonjs-miao.git';

type Manifest = { key: Pack; version: number; count: number; digest: string; size: string };
const pointer = (key: Pack) => join(root, key + '.json');
const target = (pack: Manifest) => join(root, pack.version === 1 ? packs[pack.key].revision : pack.key + '-' + pack.digest);

function valid(key: Pack, data: Manifest) {
  return (
    data?.key === key &&
    Number.isSafeInteger(data.version) &&
    data.version >= 2 &&
    Number.isInteger(data.count) &&
    data.count > 0 &&
    data.count <= 20000 &&
    typeof data.digest === 'string' &&
    /^[a-f0-9]{64}$/.test(data.digest) &&
    typeof data.size === 'string' &&
    /^\d{1,3}\.\d$/.test(data.size)
  );
}

function complete(pack: Manifest) {
  try {
    return readFileSync(join(target(pack), 'complete'), 'utf8') === pack.digest;
  } catch {
    return false;
  }
}
function baseline(key: Pack): Manifest {
  const { count, digest, size } = packs[key];

  return { key, version: 1, count, digest, size };
}
const active = new Map<Pack, Manifest>();

export function currentPack(key: Pack) {
  if (!active.has(key)) {
    try {
      const pack = JSON.parse(readFileSync(pointer(key), 'utf8'));

      if (valid(key, pack) && complete(pack)) {
        active.set(key, pack);
      }
    } catch {
      // 旧版使用提交号目录，无需迁移。
    }
    if (!active.has(key)) {
      active.set(key, baseline(key));
    }
  }

  return active.get(key)!;
}
export function installed(key: Pack) {
  return complete(currentPack(key));
}

// 校验清单只信任官方仓库，Git 镜像只负责传输图片。
async function latest(key: Pack): Promise<Manifest> {
  const res = await fetch('https://raw.githubusercontent.com/yunzaijs/alemonjs-miao/' + packs[key].branch + '/materials.json', {
    redirect: 'error',
    signal: AbortSignal.timeout(8000)
  });

  if (res.status === 404) {
    return baseline(key);
  }
  if (!res.ok) {
    throw Error('无法获取素材清单');
  }
  const pack = await res.json();

  if (!valid(key, pack)) {
    throw Error('素材清单无效');
  }

  return pack;
}

export function imageData(key: Pack, path: string) {
  if (!(key === 'icons' ? iconPattern : facePattern).test(path)) {
    return undefined;
  }
  try {
    const data = readFileSync(join(target(currentPack(key)), path));
    const type = materialFormat(data, key === 'icons');

    return type ? 'data:image/' + type + ';base64,' + data.toString('base64') : undefined;
  } catch {
    return undefined;
  }
}

export function resolveIcon(name: string) {
  return imageData('icons', name) ?? '';
}

export function sources(mirrors: unknown) {
  const urls = new Set<string>();

  if (Array.isArray(mirrors)) {
    for (const value of mirrors) {
      if (typeof value !== 'string') {
        continue;
      }
      try {
        const prefix = new URL(value.trim());

        if (prefix.protocol === 'https:' && !prefix.username && !prefix.password && !prefix.search && !prefix.hash) {
          urls.add(prefix.href.replace(/\/+$/, '') + '/' + repository);
        }
      } catch {
        continue;
      }
    }
  }
  urls.add(repository);

  return [...urls];
}

async function download(pack: Manifest, url: string, dir: string) {
  const git = await import('isomorphic-git');
  const { request } = await import('isomorphic-git/http/node');
  const { key } = pack;
  const signal = AbortSignal.timeout(300000);
  const options = { fs, dir, cache: {} };

  await git.clone({
    ...options,
    url,
    ref: packs[key].branch,
    depth: 1,
    singleBranch: true,
    noTags: true,
    noCheckout: true,
    http: { request: args => request({ ...args, signal }) }
  });
  const oid = await git.resolveRef({ ...options, ref: 'HEAD' });

  if (pack.version === 1 && oid !== packs[key].revision) {
    throw new Error('素材版本不匹配');
  }
  const paths = (await git.listFiles({ ...options, ref: 'HEAD' })).filter(path => (key === 'icons' ? iconPattern : facePattern).test(path)).sort();

  if (paths.length !== pack.count) {
    throw new Error('素材数量不匹配');
  }
  const hash = createHash('sha256');
  const output = join(dir, 'verified');

  for (const folder of new Set(paths.map(dirname))) {
    await mkdir(join(output, folder), { recursive: true });
  }
  let bytes = 0;

  for (const path of paths) {
    const { blob } = await git.readBlob({ ...options, oid, filepath: path });

    bytes += blob.length;
    if (!materialFormat(Buffer.from(blob), key === 'icons') || bytes > 256 * 1024 * 1024) {
      throw Error('素材格式或大小异常');
    }
    hash.update(path + '\0').update(blob);
    await writeFile(join(output, path), blob, { flag: 'wx' });
  }
  if (hash.digest('hex') !== pack.digest) {
    throw new Error('素材校验失败');
  }
  await writeFile(join(output, 'complete'), pack.digest);
  await rename(output, target(pack));
}

async function install(key: Pack, mirrors: unknown, update: boolean) {
  const { label } = packs[key];
  const previous = currentPack(key);
  const exists = installed(key);

  if (exists && !update) {
    return label + '已安装，跳过下载';
  }
  if (!exists && update) {
    return label + '未安装，已跳过';
  }

  const pack = await latest(key).catch(error => {
    if (exists) {
      throw error;
    }

    return baseline(key);
  });

  if (exists && pack.version < previous.version) {
    throw Error('远端版本较旧，拒绝回退');
  }
  if (exists && pack.version === previous.version) {
    if (pack.digest !== previous.digest) {
      throw Error('同版本素材校验值发生变化');
    }

    return label + '已是最新版本 v' + pack.version;
  }

  await mkdir(root, { recursive: true });
  for (const url of sources(mirrors)) {
    const dir = await mkdtemp(join(root, '.install-'));

    try {
      if (!complete(pack)) {
        await download(pack, url, dir);
      }
      if (pack.version > 1) {
        const tmp = join(dir, 'active.json');

        await writeFile(tmp, JSON.stringify(pack));
        await rename(tmp, pointer(key));
      }
      active.set(key, pack);

      return label + (exists ? '已更新' : '已安装') + '至 v' + pack.version + '，共 ' + pack.count + ' 张';
    } catch (error) {
      globalThis.logger?.warn('[miao] 素材下载失败', key, new URL(url).host, error);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
  throw new Error('所有下载源均失败');
}

const pending = new Map<Pack, Promise<string>>();

export function installMaterials(key: Pack, mirrors: unknown = [], update = false) {
  const current = pending.get(key);

  if (current) {
    return current;
  }
  const task = install(key, mirrors, update).finally(() => pending.delete(key));

  pending.set(key, task);

  return task;
}
