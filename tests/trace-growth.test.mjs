import test from 'node:test';
import assert from 'node:assert/strict';
import { growth } from '../lib/model/miao/growth.js';
import { characterGuide, guideRequest } from '../lib/model/miao/characterGuide.js';
import { SR_FACE } from '../lib/assets/character/index.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

const guide = (name, section) => characterGuide(guideRequest('/星铁' + name + section));
test('109 份行迹总表与晋阶、主技能、一次性节点分别对账', async () => {
  let complete = 0,
    limited = 0;
  for (const name of SR_FACE) {
    const link = guideRequest('/星铁' + name + '养成材料').buttons.find(([label]) => label === '全行迹材料')[1];
    assert.equal(guideRequest(link).name, name);
    const standard = (await guide(name, '养成材料')).training.flat();
    const full = (await guide(name, '全行迹材料')).training.flat();
    const d = growth('sr', name, '');
    assert.equal(full.length, 9, name);
    assert.ok(
      full.some(x => x.extra > 0),
      name
    );
    assert.equal(full[0].extra, 0, name);
    for (const [i, x] of full.entries()) {
      assert.equal(x.num, standard[i].num + x.extra, name + x.name);
      if (!d.promotionOnly) assert.equal(d.rows.find(row => row.name === x.name)?.counts[0], standard[i].num, name + x.name);
    }
    if (d.promotionOnly) limited++;
    else complete++;
  }
  assert.deepEqual([complete, limited], [108, 1]);
});
test('记忆与欢愉按独立节点逐级计算，旧六列不追加消耗', () => {
  assert.equal(growth('sr', '风堇', '').money, 2529500);
  assert.equal(growth('sr', '火花', '').money, 2568000);
  assert.equal(growth('sr', '火花', '80 80 6 10 10 10').money, 2048000);
  const stage = '70+ 80 6 9 9 9 4 4 到 80 80 6 9 9 9 6 6';
  assert.equal(rules.growth.exec('/星铁星·记忆养成 ' + stage).groups.args.trim(), stage);
  for (const x of ['70+5', '70++', '70 80+', '71+']) assert.equal(typeof growth('sr', '星·记忆', x), 'string');
  const a = growth('sr', '星·记忆', stage);
  assert.equal(a.money, 280000);
  assert.deepEqual(
    a.rows.map(x => x.counts[0]),
    [14, 8]
  );
  assert.deepEqual(a.labels.slice(-2), ['忆灵技', '忆灵天赋']);
  const b = growth('sr', '爻光', '80 80 6 10 10 10 8 到 80 80 6 10 10 10 10');
  assert.equal(b.money, 370000);
  assert.deepEqual(
    b.rows.map(x => x.counts[0]),
    [18, 8]
  );
  assert.match(growth('sr', '火花', '80 80 6 10 10 10 11'), /欢愉技等级/);
  assert.match(growth('sr', '风堇', '80 80 6 10 10 10 6 7'), /忆灵天赋等级/);
  assert.match(growth('sr', '风堇', '20 1 1 1 1 1 6 1'), /忆灵技等级需要/);
});
test('完整行迹计入额外节点一次，强化形态不重复计数', async () => {
  const full = async name => (await guide(name, '全行迹材料')).training.flat().map(x => x.num);
  assert.deepEqual(await full('绯英'), [65, 56, 71, 73, 18, 69, 139, 12, 8]);
  assert.deepEqual(await full('星神★阿哈'), [65, 64, 78, 95, 22, 85, 174, 15, 10]);
  assert.deepEqual(await full('刃Pro'), await full('刃'));
  assert.equal((await full('三月七·巡猎')).at(-1), 5);
  assert.equal(guideRequest('/原神胡桃全行迹材料'), null);
});
