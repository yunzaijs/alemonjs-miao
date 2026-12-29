import test from 'node:test';
import assert from 'node:assert/strict';
import { SR_FACE } from '../lib/assets/character/index.js';
import { characterGuide, guideRequest } from '../lib/model/miao/characterGuide.js';
import { growth } from '../lib/model/miao/growth.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

test('星铁养成材料覆盖完整角色名单，按档位展示且不误接个人背包', async () => {
  assert.equal(SR_FACE.size, 109);
  assert.equal(guideRequest('/星铁养成材料'), null);
  assert.equal(guideRequest('/星铁养成材料 信用点'), null);
  assert.equal(guideRequest('/原神胡桃养成材料'), null);
  for (const name of SR_FACE) {
    const cmd = '/星铁' + name + '养成材料';
    assert.equal(rules.growth.test(cmd), false);
    const req = guideRequest(cmd);
    assert.equal(req.tab, '养成材料', name);
    const d = await characterGuide(req);
    assert.deepEqual(
      d.training.map(g => g.length),
      [1, 3, 3, 1, 1],
      name
    );
    assert.ok(
      d.training.flat().every(x => x.name && x.num > 0 && (!x.icon || x.icon.startsWith('data:'))),
      name
    );
    assert.equal(d.training[4][0].name, '命运的足迹');
    assert.ok(req.buttons.some(([, cmd]) => cmd === '/星铁' + name + '素材'));
  }
});
test('总量按角色读取，星神与普通欢愉角色分开，加载图标不污染下次查询', async () => {
  const req = guideRequest('/星铁星神★阿哈养成材料');
  const d = await characterGuide(req, async (rows, kind) => {
    if (kind === 'railMaterial') for (const x of rows) x.icon = 'icon-' + x.id;
  });
  assert.deepEqual(
    d.training.flat().map(x => x.num),
    [65, 56, 71, 73, 18, 69, 139, 12, 8]
  );
  assert.equal(d.training[3][0].name, '伪觉者的期许');
  assert.ok(d.training.flat().every(x => x.icon));
  assert.ok(!(await characterGuide(req)).training.flat().some(x => x.icon.startsWith('icon-')));
  assert.deepEqual(
    (await characterGuide(guideRequest('/星铁绯英养成材料'))).training.flat().map(x => x.num),
    [65, 48, 64, 51, 14, 53, 104, 9, 6]
  );
  assert.equal((await characterGuide(guideRequest('/星铁绯英素材'))).training, undefined);
});
test('缺逐级表时保留晋阶与经验，正确区分突破状态并拒绝未支持的行迹费用', () => {
  const d = growth('sr', '砂金•戏浪', '60 60 到 80 80', true);
  assert.equal(d.promotionOnly, true);
  assert.equal(d.money, 240000);
  assert.deepEqual(d.labels, ['角色', '光锥']);
  assert.equal(d.rows.find(x => x.name === '嗤笑丑面').counts[0], 55);
  assert.equal(growth('sr', '砂金•戏浪', '60+ 60 到 80 80', true).money, 160000);
  assert.match(growth('sr', '星神★阿哈', '80 80 6 10 10 10'), /缺少逐级行迹费用/);
  assert.equal(growth('sr', '克拉拉', '').promotionOnly, false);
});
