import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
// 路由会间接载入素材模块，必须先隔离工作目录。
const cwd = process.cwd();
const dir = await mkdtemp(join(tmpdir(), 'miao-pack-test-'));
process.chdir(dir);
test.after(async () => {
  process.chdir(cwd);
  await rm(dir, { recursive: true, force: true });
});
const { miaoRouteRules } = await import('../lib/constants/mihoyo.js');

test('素材菜单、选择与角色指令分开', () => {
  for (const command of [
    '/喵喵安装素材',
    '/喵喵安装素材 星铁头像',
    '/喵喵安装素材原神头像',
    '/喵喵安装素材 星铁图标',
    '/喵喵安装素材 全部',
    '/喵喵更新素材',
    '/喵喵更新素材 星铁',
    '/喵喵更新素材 原神头像'
  ]) {
    assert(miaoRouteRules.installMaterials.test(command));
  }
  assert(!miaoRouteRules.installMaterials.test('/胡桃素材'));
  assert(!miaoRouteRules.installMaterials.test('/喵喵安装素材 https://example.org'));
});

test('干净构建不含扩展图库', async () => {
  const files = await readdir(new URL('../lib/assets', import.meta.url), { recursive: true });
  assert(files.filter(f => /\.(webp|png|jpg)$/.test(f)).length < 60, '检查 lib 中是否残留旧版素材');
});

test('可选素材按需加载', async t => {
  const { installMaterials, sources, installed, resolveIcon, currentPack } = await import('../lib/model/miao/materials.js');
  const { getCharacterFace, GS_FACE, SR_FACE } = await import('../lib/assets/character/index.js');
  const [remote] = sources([]);
  assert.deepEqual(sources(['https://a.example.org/', 'https://b.example.org/p', 'https://a.example.org', 'http://invalid', 'bad']), [
    'https://a.example.org/' + remote,
    'https://b.example.org/p/' + remote,
    remote
  ]);
  assert(GS_FACE.has('胡桃') && SR_FACE.has('希儿'));
  assert.equal(getCharacterFace('gs', '胡桃'), undefined);
  assert.equal(resolveIcon('icon/skill/1001_basic_atk.png'), '');
  assert.equal(resolveIcon('icon/skill/../file.png'), '');
  assert.deepEqual(await readdir(dir), []);
  assert.match(await installMaterials('gs', [], true), /未安装/);
  if (process.env.MIAO_TEST_DOWNLOAD !== '1') return;
  const first = installMaterials('gs', ['https://127.0.0.1:1']);
  assert.equal(first, installMaterials('gs'));
  await first;
  assert(installed('gs') && !installed('sr') && !installed('icons'));
  assert.ok(getCharacterFace('gs', '胡桃')?.startsWith('data:image/webp;base64,'));
  assert.match(await installMaterials('gs'), /跳过下载/);
  await installMaterials('sr');
  assert.match(getCharacterFace('sr', '希儿'), /^data:image\/webp;base64,/);
  await installMaterials('icons');
  assert.match(resolveIcon('icon/skill/1001_basic_atk.png'), /^data:image\/png;base64,/);

  assert.match(await installMaterials('gs', [], true), /最新版本/);
  const old = currentPack('gs');
  const manifest = { ...old, version: old.version + 1 };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(manifest));
  assert.match(await installMaterials('gs', [], true), /已更新至/);
  assert.equal(currentPack('gs').version, old.version + 1);
  assert.ok(getCharacterFace('gs', '胡桃')?.startsWith('data:image/webp;base64,'));
  manifest.version++;
  manifest.digest = '0'.repeat(64);
  await assert.rejects(installMaterials('gs', [], true), /下载源/);
  assert.equal(currentPack('gs').version, old.version + 1);
  assert.ok(getCharacterFace('gs', '胡桃'));
  fetch.mock.restore();
});
