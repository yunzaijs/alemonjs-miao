import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryQuery as query } from '../lib/model/miao/library.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
test('资料库筛选和分页不依赖账号', () => {
  const first = query('/原神角色筛选 五星 火');
  assert.ok(first.items.length && first.items.every(x => x.role.star === 5 && x.role.tags.includes('火')));
  const second = query(first.base + ' 第2页');
  assert.equal(second.page, 2);
  assert.ok(second.items.every(x => !first.items.some(y => x.role.name === y.role.name)));
  assert.ok(query('/星铁角色筛选 巡猎').items.some(x => x.role.name === '希儿'));
  for (const text of ['/原神角色列表', '/原神今日素材', '/星铁末日幻影', '/绝区零探索', '/原神生日']) assert.ok(!miaoRouteRules.library.test(text));
});
test('材料、声优、生日、文本与双角色对照', () => {
  for (const cmd of ['材料反查 霓裳花', '生日查询 7月15日', '声优查询 陶典']) assert.ok(query('/原神' + cmd).items.some(x => x.role.name === '胡桃'));
  assert.ok(query('/星铁文本检索 量子').items.some(x => x.detail.includes('量子')));
  assert.equal(query('/星铁角色对比 希儿 景元').items.length, 2);
  assert.equal(query('/原神角色对比 胡桃 胡桃').total, 0);
  assert.equal(query('/喵喵材料反查 不存在的材料').total, 0);
});
