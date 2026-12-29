import { test } from 'node:test';
import assert from 'node:assert/strict';
import { equipmentNames, equipmentAliasRows } from '../lib/model/miao/equipmentAlias.js';
import { parseWeapon } from '../lib/model/miao/weaponStage.js';
import { parseCone } from '../lib/model/miao/coneChange.js';
import { selectEquipment } from '../lib/model/miao/equipment.js';
import { resolveAliasQuery } from '../lib/model/miao/roleAlias.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const gs = { name: '胡桃', id: 10000046 },
  sr = { name: '希儿', id: 1102 };
test('全部展示别名能回查，重名返回多项，武器光锥分开处理', () => {
  for (const game of ['gs', 'sr']) {
    const list = equipmentAliasRows(game, '');
    assert.ok(list.length > 100);
    for (const { name, words } of list) for (const word of words) assert.ok(equipmentNames(game, word).includes(name), word + ' -> ' + name);
  }
  assert.equal(equipmentAliasRows('gs', '一心传名刀').length, 2);
  assert.deepEqual(equipmentNames('gs', '「一心传」名刀'), ['「一心传」名刀']);
  assert.equal(equipmentNames('sr', '护摩').length, 0);
  assert.deepEqual(equipmentNames('gs', '一心传').sort(), ['笼钓瓶一心', '「一心传」名刀'].sort());
  assert.match(parseCone('记忆', sr), /记忆的质料、记忆中的模样/);
  assert.match(parseWeapon('一心传', gs), /多件装备/);
  assert.match(parseWeapon('绿剑', gs), /类型/);
  assert.match(parseCone('银河城', sr), /可靠/);
  assert.match(parseWeapon('温迪新专武', gs), /数据/);
});
test('当前角色、指定角色、角色别名、自定义别名和 Pro 专武', () => {
  assert.equal(parseWeapon('精5专武', gs).name, '护摩之杖');
  assert.equal(parseWeapon('80级精3雷神专武', gs).name, '薙草之稻光');
  assert.equal(parseWeapon('鱼叉', gs).name, '「渔获」');
  assert.equal(parseCone('满叠专武', sr).name, '于夜色中');
  assert.equal(parseCone('夜色', sr).name, '于夜色中');
  assert.deepEqual(equipmentNames('sr', '希儿Pro专武'), ['于夜色中']);
  assert.deepEqual(equipmentNames('gs', '枫原万叶专武'), ['苍古自由之誓']);
  const custom = [{ game: 'gs', alias: '临时堂主', name: '胡桃', custom: true }];
  assert.deepEqual(equipmentNames('gs', '临时堂主专武', '', custom), ['护摩之杖']);
  assert.deepEqual(equipmentNames('gs', '临时堂主专武'), []);
  assert.equal(resolveAliasQuery('/原神临时堂主专武', custom)[0].route, 'signature');
  assert.ok(!miaoRouteRules.signature.test('/胡桃换雷神专武'));
  assert.ok(miaoRouteRules.gearChange.test('/胡桃换雷神专武'));
});
test('图鉴同一映射，保留旧简称与圣遗物规则', () => {
  const rows = ['若水', '护摩之杖', '渔获', '炽烈的炎之魔女'].map(name => ({ name }));
  for (const [word, name] of [
    ['若水弓', '若水'],
    ['堂主专武', '护摩之杖'],
    ['鱼叉', '渔获'],
    ['魔女', '炽烈的炎之魔女']
  ]) {
    assert.equal(selectEquipment(rows, word, 'gs')[0]?.name, name);
  }
});
