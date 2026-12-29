import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// 素材根目录在模块加载时确定。缺图测试必须独立于本机已安装的可选素材包。
const previousRoot = process.env.MIAO_MATERIAL_DIR;
process.env.MIAO_MATERIAL_DIR = join(tmpdir(), 'miao-guide-' + randomUUID());
const { guideRequest, characterGuide } = await import('../lib/model/miao/characterGuide.js');
const { skillIcons } = await import('../lib/model/miao/skillIcons.js');
const { GS_FACE, SR_FACE } = await import('../lib/assets/character/index.js');
const { default: router } = await import('../lib/router.js');
if (previousRoot === undefined) delete process.env.MIAO_MATERIAL_DIR;
else process.env.MIAO_MATERIAL_DIR = previousRoot;

test('原神与星铁角色快捷操作按游戏和角色闭合，简称还原全名', () => {
  assert.equal(guideRequest('/万叶天赋').name, '枫原万叶');
  assert.equal(guideRequest('/原神希儿图鉴'), null);
  assert.equal(guideRequest('/星铁胡桃图鉴'), null);
  assert.equal(guideRequest('/原神今日素材'), null);
  for (const [names, game] of [
    [GS_FACE, 'gs'],
    [SR_FACE, 'sr']
  ])
    for (const name of names) {
      const request = guideRequest('/' + name + '图鉴');
      assert.equal(request.game, game, name);
      assert.ok(request.buttons.length <= 5);
      for (const [, command] of request.buttons) {
        assert.equal(router.current[0].children.filter(r => r.regular.test(command)).length, 1, command);
        if (command === '/喵喵资料帮助') continue;
        const target = guideRequest(command);
        assert.equal(target.name, name, command);
        assert.equal(target.game, game, command);
        assert.ok(target.buttons.some(([label]) => label === '图鉴'));
      }
    }
});
test('仅补当前页面缺失图标，离线仍有资料，过滤内部技能', async () => {
  const calls = [];
  const fill = async (items, kind) => {
    calls.push(kind);
    for (const item of items) item.icon = 'icon-' + item.name;
  };
  const g = await characterGuide(guideRequest('/胡桃素材'), fill);
  assert.equal(g.materialIcons['霓裳花'], 'icon-霓裳花');
  assert.equal(Object.keys(g.materialIcons).length, 6);
  assert.ok(calls.includes('material'));
  calls.length = 0;
  const s = await characterGuide(guideRequest('/希儿行迹'), fill);
  assert.ok(!calls.includes('srMaterial'));
  assert.ok(!s.srData.skills.some(x => x.type_text.startsWith('dev_')));
  assert.ok(s.srData.skills.find(x => x.name === '幻身').simple_desc.includes('隐身'));
  const offline = await characterGuide(guideRequest('/希儿素材'), async () => {
    throw Error('offline');
  });
  assert.equal(offline.srData.materials.find(x => x.name === '虚幻铸铁').num, 65);
});
test('米游社技能图按模块和名称匹配，忽略非官方地址与损坏模块', () => {
  const cdn = 'https://act-upload.mihoyo.com/';
  const module = (name, component_id, data) => ({ name, components: [{ component_id, data: JSON.stringify(data) }] });
  const icons = skillIcons([
    module('天赋', 'role_talent', {
      list: [
        { title: '蝶引来生', icon: cdn + '1' },
        { title: '其他', icon: 'https://example.com/2' }
      ]
    }),
    module('命之座', 'multi_table', { tables: [{ row: [['<span data-image-url="' + cdn + '2">赤团开时斜飞去</span>']] }] }),
    module('角色行迹', 'trace_graph', { points: [{ name: '强袭', icon: cdn + '3' }] }),
    module('角色星魂', 'character_rich', { richText: '<tr><td data-image-url="' + cdn + '4">【1】斩尽</td></tr>' }),
    { name: 'other', components: [{ componentId: 'trace_graph', data: 'invalid' }] }
  ]);
  assert.deepEqual(icons, { 'talent:蝶引来生': cdn + '1', 'cons:赤团开时斜飞去': cdn + '2', 'talent:强袭': cdn + '3', 'cons:斩尽': cdn + '4' });
});
