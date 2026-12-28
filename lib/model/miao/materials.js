import { createHash } from 'node:crypto';
import fs, { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile, rename } from 'node:fs/promises';
import { join, dirname } from 'node:path';

const packs = {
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
const keys = Object.keys(packs);
const root = join(process.cwd(), 'data', 'alemonjs-miao', 'materials');
const target = (key) => join(root, packs[key].revision);
const repository = 'https://github.com/yunzaijs/alemonjs-miao.git';
const iconPattern = /^icon\/(skill|item)\/[a-zA-Z0-9_]+\.png$/;
const facePattern = /^face\/[^/\\:]+\.webp$/u;
function installed(key) {
    try {
        return readFileSync(join(target(key), 'complete'), 'utf8') === packs[key].digest;
    }
    catch {
        return false;
    }
}
function imageData(key, path) {
    if (!(key === 'icons' ? iconPattern : facePattern).test(path)) {
        return undefined;
    }
    try {
        return 'data:image/' + (key === 'icons' ? 'png' : 'webp') + ';base64,' + readFileSync(join(target(key), path), 'base64');
    }
    catch {
        return undefined;
    }
}
function resolveIcon(name) {
    return imageData('icons', name) ?? '';
}
function sources(mirrors) {
    const urls = new Set();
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
            }
            catch {
                continue;
            }
        }
    }
    urls.add(repository);
    return [...urls];
}
async function download(key, url, dir) {
    const git = await import('isomorphic-git');
    const { request } = await import('isomorphic-git/http/node');
    const pack = packs[key];
    const signal = AbortSignal.timeout(300000);
    const options = { fs, dir, cache: {} };
    await git.clone({
        ...options,
        url,
        ref: pack.branch,
        depth: 1,
        singleBranch: true,
        noTags: true,
        noCheckout: true,
        http: { request: args => request({ ...args, signal }) }
    });
    if ((await git.resolveRef({ ...options, ref: 'HEAD' })) !== pack.revision) {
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
    for (const path of paths) {
        const { blob } = await git.readBlob({ ...options, oid: pack.revision, filepath: path });
        hash.update(path + '\0').update(blob);
        await writeFile(join(output, path), blob, { flag: 'wx' });
    }
    if (hash.digest('hex') !== pack.digest) {
        throw new Error('素材校验失败');
    }
    await writeFile(join(output, 'complete'), pack.digest);
    await rename(output, target(key));
}
async function install(key, mirrors) {
    const { label, count } = packs[key];
    if (installed(key)) {
        return label + '已安装，跳过下载';
    }
    await mkdir(root, { recursive: true });
    for (const url of sources(mirrors)) {
        const dir = await mkdtemp(join(root, '.install-'));
        try {
            await download(key, url, dir);
            return label + '已安装，共 ' + count + ' 张';
        }
        catch (error) {
            if (installed(key)) {
                return label + '已安装';
            }
            globalThis.logger?.warn('[miao] 素材下载失败', key, new URL(url).host, error);
        }
        finally {
            await rm(dir, { recursive: true, force: true });
        }
    }
    throw new Error('所有下载源均失败');
}
const pending = new Map();
function installMaterials(key, mirrors = []) {
    const current = pending.get(key);
    if (current) {
        return current;
    }
    const task = install(key, mirrors).finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
}

export { imageData, installMaterials, installed, keys, packs, resolveIcon, sources };
