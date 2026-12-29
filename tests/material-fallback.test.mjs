import test from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';

test('清单双源、内置兜底与离线更新判断', async t => {
  const root = await mkdtemp(join(tmpdir(), 'miao-manifest-'));
  process.env.MIAO_MATERIAL_DIR = root;
  t.after(async () => {
    delete process.env.MIAO_MATERIAL_DIR;
    await rm(root, { recursive: true, force: true });
  });
  const { installMaterials, currentPack, publishedPack, materialFailure } = await import('../lib/model/miao/materials.js');
  const urls = [];
  const fail = async url => {
    urls.push(new URL(url).host);
    throw new Error('timeout');
  };
  const fetch = t.mock.method(globalThis, 'fetch', fail);
  for (const key of ['common', 'gsRole', 'gsEquip', 'gsItem']) {
    const pack = publishedPack(key);
    const dest = join(root, key + '-' + pack.digest);
    await mkdir(dest);
    await writeFile(join(dest, 'complete'), pack.digest);
    // 模拟已安装的版本指针。清单不可达时更新不能误报最新。
    await writeFile(join(root, key + '.json'), JSON.stringify(pack));
    assert.deepEqual(currentPack(key), pack);
    await assert.rejects(installMaterials(key, [], true), /清单均不可用/);
  }
  assert.deepEqual(urls.slice(0, 2), ['raw.githubusercontent.com', 'api.github.com']);
  // 新安装时双源不可达，按内置摘要找到缓存，缺失的文件仍需校验。
  const pinned = publishedPack('srRole');
  const incomplete = join(root, 'srRole-' + pinned.digest);
  await mkdir(incomplete);
  await writeFile(join(incomplete, 'complete'), pinned.digest);
  await assert.rejects(installMaterials('srRole'), error => materialFailure(error) === '数量不匹配');
  fetch.mock.mockImplementation(async url => (url.includes('api.github.com') ? Response.json(publishedPack('common')) : new Response(null, { status: 503 })));
  assert.match(await installMaterials('common', [], true), /最新版本/);
  fetch.mock.mockImplementation(async () => Response.json({ ...publishedPack('common'), key: 'gs' }));
  await assert.rejects(installMaterials('common', [], true), /清单无效/);
  assert.equal(materialFailure(Object.assign(new Error('/private/secret'), { code: 'ENOSPC' })), '磁盘空间不足');
  assert.doesNotMatch(materialFailure(new Error('/private/secret')), /secret/);
});
