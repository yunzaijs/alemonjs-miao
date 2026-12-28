import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

test('素材菜单、选择与角色指令分开', () => {
  for (const command of ['/喵喵安装素材', '#喵喵安装素材 星铁头像', '/喵喵安装素材原神头像', '/喵喵安装素材 星铁图标', '/喵喵安装素材 全部']) {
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
  const cwd = process.cwd();
  const dir = await mkdtemp(join(tmpdir(), 'miao-pack-test-'));
  t.after(async () => {
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  const { installMaterials, sources, installed, resolveIcon } = await import('../lib/model/miao/materials.js');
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
  if (process.env.MIAO_TEST_DOWNLOAD !== '1') return;
  const first = installMaterials('gs', ['https://127.0.0.1:1']);
  assert.equal(first, installMaterials('gs'));
  await first;
  assert(installed('gs') && !installed('sr') && !installed('icons'));
  assert.match(getCharacterFace('gs', '胡桃'), /^data:image\/webp;base64,/);
  assert.match(await installMaterials('gs'), /跳过下载/);
  await installMaterials('sr');
  assert.match(getCharacterFace('sr', '希儿'), /^data:image\/webp;base64,/);
  await installMaterials('icons');
  assert.match(resolveIcon('icon/skill/1001_basic_atk.png'), /^data:image\/png;base64,/);
});
