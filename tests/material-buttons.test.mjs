import test from 'node:test';
import assert from 'node:assert/strict';
import { materialBubble } from '../lib/response/miao/installMaterials.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

function buttons(...args) {
  const parts = materialBubble('三游素材', ...args).value;
  assert.equal(parts[0].type, 'Markdown');
  const rows = parts.find(x => x.type === 'BT.group')?.value ?? [];
  const commands = {};
  for (const row of rows) {
    assert.ok(row.value.map(x => x.value).join('').length <= 8);
    for (const { value, options } of row.value) {
      assert.equal(options.type, 'command');
      assert.equal(options.autoEnter, true);
      assert.ok(miaoRouteRules.installMaterials.test(options.data), options.data);
      assert.ok(!options.data.includes('卸载'));
      commands[value] = options.data;
    }
  }
  return commands;
}

test('素材菜单按钮命中管理路由，拒绝访问不发送按钮', () => {
  const menu = buttons('menu');
  assert.equal(Object.keys(menu).length, 8);
  for (const game of ['原神', '星铁', '绝区零']) assert.equal(menu['装' + game], '/喵喵安装素材 ' + game);
  assert.deepEqual(buttons('denied'), {});
  assert.deepEqual(buttons('progress'), { 素材状态: '/喵喵素材' });
});

test('素材结果保留重试范围，检查失败可修复，正常安装可加装高清', () => {
  assert.equal(buttons('result', '安装', '原神', true).重试安装, '/喵喵安装素材 原神');
  assert.equal(buttons('result', '检查', '星铁装备', true).修复异常, '/喵喵修复素材 星铁装备');
  assert.equal(buttons('result', '更新', '', true).重试更新, '/喵喵更新素材');
  assert.equal(buttons('result', '安装', '绝区零').加装高清, '/喵喵安装素材 绝区零高清');
  buttons('result', '卸载', '全部', true);
});
