import test from 'node:test';
import assert from 'node:assert/strict';
import { selectEquipment, legacyEquipment, newEquipment } from '../lib/model/miao/equipment.js';
const encoded = blocks => '<div data-data="' + encodeURIComponent(JSON.stringify(blocks)) + '"></div>';
test('别名、精确名称和同名片段的选择顺序', () => {
  const entries = ['炽烈的炎之魔女', '天空之翼', '天空之刃', '天空之傲'].map(name => ({ name }));
  assert.equal(selectEquipment(entries, '魔女')[0].name, '炽烈的炎之魔女');
  assert.equal(selectEquipment(entries, '天空弓')[0].name, '天空之翼');
  assert.equal(selectEquipment(entries, '天空').length, 3);
  assert.deepEqual(selectEquipment(entries, '不存在'), []);
});
test('原神旧词条取最终属性并累计各阶段材料', () => {
  const material = [{ name: '样例', num: '4' }];
  const html = encoded([
    { partKey: 'description', data: { content: '<p>增幅<span>12%</span></p>' } },
    { partKey: 'value', data: { data: [{ material }, { material, name_: '90级', basic: [{ value: '攻击力：600' }] }] } }
  ]);
  const d = legacyEquipment(html, false);
  assert.equal(d.skill, '增幅12%');
  assert.deepEqual(d.stats, ['攻击力 600']);
  assert.equal(d.materials[0].num, 8);
});
test('原神新词条与星铁光锥各自解析', () => {
  const d = newEquipment([
    {
      components: [
        {
          component_id: 'equipment_growth_info',
          data: JSON.stringify({
            list: [{ tab_name: '90级', attr: [{ value: ['<p>基础攻击力: 741</p><p>攻击力: 16.5%</p>'] }], materials: [{ nickname: '道具', amount: 5 }] }]
          })
        }
      ]
    }
  ]);
  assert.deepEqual(d.stats, ['基础攻击力 741', '攻击力 16.5%']);
  assert.equal(d.materials[0].name, '道具');
  const sr = legacyEquipment(
    encoded([
      { partKey: 'main', data: { skill: '<b>叠影</b>' } },
      { partKey: 'value', data: { material: [{ name: '80级', life: 1000, attack: 600, defense: 300 }] } }
    ]),
    true
  );
  assert.equal(sr.stats[1], '攻击力 600');
  assert.equal(sr.skill, '叠影');
});
