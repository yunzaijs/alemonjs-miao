import assert from 'node:assert/strict';
import test from 'node:test';
import { convertEnka, visible, openShowcase } from '../lib/model/miao/zzzEnka.js';
const uid = '100000001';
const a = {
  Id: 1191,
  Level: 60,
  TalentLevel: 5,
  SkillLevelList: [{ Level: 12 }, { Index: 5, Level: 6 }],
  Weapon: { Id: 14102, Level: 60, BreakLevel: 5 },
  EquippedList: [1, 2, 3, 4].map(Slot => ({
    Slot,
    Equipment: {
      Id: 31040 + Slot,
      Level: 14,
      MainPropertyList: [{ PropertyId: 11103, PropertyValue: 550 }],
      RandomPropertyList: [{ PropertyId: 20103, PropertyValue: 240, PropertyLevel: 2 }]
    }
  }))
};
const d = {
  avatars: {
    1191: { Name: 'x', BaseProps: { 12101: 100, 20101: 500, 21101: 5000 }, GrowthProps: { 12101: 10000 }, PromotionProps: [{}], CoreEnhancementProps: [{}] }
  },
  locs: { 'zh-cn': { x: '艾莲', w: '钢铁肉垫', s: '啄木鸟电音' } },
  property: {},
  weapons: { 14102: { ItemName: 'w', MainStat: { PropertyId: 12101, PropertyValue: 46 }, SecondaryStat: { PropertyId: 20103, PropertyValue: 960 } } },
  equipments: {
    Items: Object.fromEntries(a.EquippedList.map(x => [x.Equipment.Id, { Rarity: 4, SuitId: 31000 }])),
    Suits: { 31000: { Name: 's', SetBonusProps: { 20103: 800 } } }
  }
};
test('公开音擎、驱动盘、套装与影画等级按独立规则结算', () => {
  const p = convertEnka(a, d);
  assert.equal(p.disks[0].main[0].value, '2090');
  assert.equal(p.weapon.stats[0].value, '684');
  assert.equal(p.weapon.stats[1].value, '2400');
  assert.deepEqual(
    p.skills.map(x => x.level),
    ['16', '6']
  );
  assert.equal(p.properties.find(x => x.name === '攻击力').value, '843');
  assert.equal(p.properties.find(x => x.name === '暴击率').value, '56.2%');
  assert.throws(() => convertEnka({ ...a, EquippedList: [a.EquippedList[0], a.EquippedList[0]] }, d));
});
test('过滤隐藏角色、错号和重复 ID，显式公开读取不带凭据并复用 TTL', async t => {
  const data = { uid, ttl: 60, PlayerInfo: { ShowcaseDetail: { AvatarList: [{ Id: 1234, IsHidden: true }] } } };
  assert.deepEqual(visible(data, uid), []);
  assert.throws(() => visible(data, '100000002'));
  assert.throws(() => visible({ ...data, PlayerInfo: { ShowcaseDetail: { AvatarList: [a, a] } } }, uid));
  let count = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    count++;
    assert.equal(url, 'https://enka.network/api/zzz/uid/' + uid);
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(Object.keys(options.headers), ['User-Agent']);
    return Response.json(data);
  });
  await assert.rejects(openShowcase('../100000001'));
  await Promise.all([openShowcase(uid), openShowcase(uid)]);
  assert.deepEqual((await openShowcase(uid)).rows, []);
  assert.equal(count, 1);
});
