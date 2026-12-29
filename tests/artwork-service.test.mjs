import test from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdir, writeFile, readFile, rm, mkdtemp, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

test('自动核对当前角色、技能、装备和养成需求', () => {
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/artwork/check.mjs'], {
    env: { ...process.env, MIAO_BUNDLES: join(tmpdir(), 'miao-no-bundles') }
  });
});
test('新增角色缺少头像时自动检查必须失败', () => {
  const code = "import {GS_FACE} from './src/assets/character/index.ts'; GS_FACE.add('新增角色验收'); await import('./scripts/artwork/check.mjs')";
  const run = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', code], {
    encoding: 'utf8',
    env: { ...process.env, MIAO_BUNDLES: join(tmpdir(), 'miao-no-bundles') }
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /缺图 gs\|face\|新增角色验收/);
});
test('管理命令分组与缺图回退，安装、检查、修复和卸载互不影响', async t => {
  const temp = await mkdtemp(join(tmpdir(), 'miao-library-'));
  process.env.MIAO_MATERIAL_DIR = join(temp, 'materials');
  t.after(async () => {
    await rm(temp, { recursive: true, force: true });
  });
  const { artwork, installMaterials, checkMaterials, uninstallMaterials, materialSelection } = await import('../lib/model/miao/materials.js');
  const { getArtworkLoader } = await import('../lib/model/miao/artwork.js');
  const { miaoRouteRules } = await import('../lib/constants/mihoyo.js');
  for (const cmd of ['素材状态', '素材', '安装素材 绝区零', '检查素材', '修复素材 星铁装备', '卸载素材 原神高清', '更新素材 绝区零驱动盘'])
    assert.ok(miaoRouteRules.installMaterials.test('/喵喵' + cmd));
  assert.ok(!miaoRouteRules.installMaterials.test('/喵喵卸载素材 ../all'));
  assert.deepEqual(materialSelection('更新'), []);
  assert.deepEqual(materialSelection('安装', '绝区零'), ['common', 'zzzRole', 'zzzEquip', 'zzzItem']);
  const png = await readFile(new URL('../src/assets/common/icon.png', import.meta.url));
  const file = 'files/' + createHash('sha256').update(png).digest('hex');
  const index = JSON.stringify({ 'zzz|weapon|深海访客|': file });
  const digest = createHash('sha256')
    .update('catalog.json\0')
    .update(index)
    .update(file + '\0')
    .update(png)
    .digest('hex');
  const base = join(temp, 'bundles', 'materials-zzz-equipment');
  await mkdir(join(base, 'files'), { recursive: true });
  await writeFile(join(base, 'catalog.json'), index);
  await writeFile(join(base, file), png);
  await writeFile(join(base, 'materials.json'), JSON.stringify({ version: 2, count: 1, digest, size: '0.1', key: 'zzzEquip' }));
  await installMaterials('zzzEquip');
  assert.deepEqual(materialSelection('检查'), ['zzzEquip']);
  const prepare = getArtworkLoader({ prepareMihoyoIcons: async () => assert.fail('已命中本地包') });
  const rows = [{ name: '深海访客' }];
  await prepare(rows, 'wEngine');
  assert.ok(rows[0].icon.startsWith('data:image/png'));
  const dest = join(temp, 'materials', 'zzzEquip-' + digest, file);
  await writeFile(dest, 'broken');
  assert.equal(artwork('zzz', 'weapon', '深海访客'), undefined);
  await assert.rejects(checkMaterials('zzzEquip'), /损坏/);
  await installMaterials('zzzEquip', [], false, true);
  await checkMaterials('zzzEquip');
  await unlink(dest);
  await assert.rejects(checkMaterials('zzzEquip'), /数量/);
  await installMaterials('zzzEquip', [], false, true);
  await uninstallMaterials('zzzEquip');
  assert.equal(artwork('zzz', 'weapon', '深海访客'), undefined);
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    assert.ok(url.includes('app_sn=zzz_wiki&channel_id=45'));
    return Response.json({
      retcode: 0,
      data: { list: [{ id: 45, list: [{ content_id: 1, title: '深海访客', icon: 'https://act-upload.mihoyo.com/engine.png' }] }] }
    });
  });
  process.env.MIAO_WIKI_DIR = join(temp, 'wiki');
  const online = getArtworkLoader({ prepareMihoyoIcons: async items => assert.ok(items[0].icon.endsWith('engine.png')) });
  await online([{ name: '深海访客' }], 'wEngine');
  assert.equal(fetch.mock.callCount(), 1);
});
