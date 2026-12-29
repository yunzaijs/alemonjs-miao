import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { compareWeapons } from '../lib/model/miao/weaponCompare.js';
import { simulateGear } from '../lib/model/miao/gearChange.js';
import { enemyPreference, targetLevel } from '../lib/model/miao/enemyLevel.js';
import { libraryQuery, characterTable } from '../lib/model/miao/library.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';
test('用户、平台、机器人隔离，星铁等级固定，异常输入不改配置', async () => {
  const cache = new Map();
  const db = { get: k => cache.get(k), set: (k, v) => cache.set(k, v), del: k => cache.delete(k) };
  const user = { UserId: 'u', Platform: 'qq-bot', BotId: 'one' };
  assert.equal(await enemyPreference(user, '103', db), 103);
  assert.equal(await enemyPreference(user, '', db), 103);
  for (const patch of [{ UserId: 'v' }, { BotId: 'two' }, { Platform: 'other' }]) assert.equal(await enemyPreference({ ...user, ...patch }, '', db), 90);
  assert.equal(await targetLevel(user, 'sr'), 80);
  for (const x of ['0', '-1', '1000', '1.5', 'NaN']) await assert.rejects(enemyPreference(user, x, db));
  assert.equal(await enemyPreference(user, '', db), 103);
  assert.equal(await enemyPreference(user, '重置', db), 90);
  assert.equal(cache.size, 0);
});
test('目标等级参与普通、换装与武器对比的防御公式，分子仍取本人等级', () => {
  const actor = {
    id: 10000046,
    name: '胡桃',
    level: 90,
    talent: { a: 9, e: 9, q: 9 },
    combat: { atkBase: 715, atk: 1600, cpct: 0.6, cdmg: 2, hpBase: 15000, hp: 30500, defBase: 900 },
    artifacts: [],
    weapon: {
      name: '护摩之杖',
      level: 90,
      affix: 1,
      stats: [
        { key: 'FIGHT_PROP_BASE_ATTACK', value: '608' },
        { key: 'FIGHT_PROP_CRITICAL_HURT', value: '66.2%' }
      ]
    }
  };
  const old = damage('gs', actor),
    next = damage('gs', actor, '', '', [], 103);
  assert.equal(old.defense, 0.5);
  assert.equal(next.defense, 190 / 393);
  assert.ok(next.rows[0].expected < old.rows[0].expected);
  const swap = simulateGear('gs', [actor, { ...actor, name: '香菱', id: 10000023 }], '胡桃', '香菱武器', 103);
  assert.equal(swap.level, 103);
  assert.equal(swap.hits[0].after, next.rows[0].expected);
  assert.equal(swap.hits[0].before, next.rows[0].expected);
  const weapons = compareWeapons([actor], '胡桃', 1, 1, 103);
  assert.equal(weapons.level, 103);
  assert.equal(weapons.current, next.rows[0].expected);
  assert.equal(weapons.items.find(x => x.current).one, weapons.current);
});
test('依输入次序交集、跨页稳定、别名与追加角色去重', () => {
  const query = t => libraryQuery('/原神角色筛选 ' + t);
  const first = query('水 火 五星'),
    items = Array.from({ length: first.pages }, (_, i) => query('水 火 五星 第' + (i + 1) + '页').items).flat();
  const expected = ['水', '火'].flatMap(e =>
    characterTable('gs')
      .filter(r => r.star === 5 && r.tags[0] === e)
      .map(r => r.name)
  );
  assert.deepEqual(
    items.map(x => x.role.name),
    expected
  );
  assert.deepEqual(
    query('夜兰 胡桃 行秋').items.map(x => x.role.name),
    ['夜兰', '胡桃', '行秋']
  );
  assert.deepEqual(query('胡桃 充能沙').items, []);
  const extra = query('璃月 火 +枫原万叶 +胡桃').items.map(x => x.role.name);
  assert.equal(extra.at(-1), '枫原万叶');
  assert.equal(extra.filter(n => n === '胡桃').length, 1);
  assert.equal(query('+水').total, 0);
  assert.equal(libraryQuery('/原神角色筛选 +自定义', [{ name: '胡桃', alias: '自定义', custom: true, game: 'gs' }]).items[0].role.name, '胡桃');
  assert.equal(libraryQuery('/星铁角色筛选 雷 量子 五星').items[0].role.tags[0], '雷');
});
test('面板刷新、帮助与个人查询边界', () => {
  for (const x of ['原神面板更新', '喵喵更新全部面板', '星铁获取游戏角色详情 100000001', '原神全部面板更新'])
    assert.ok(rules.profileList.exec('/' + x)?.groups.refresh);
  for (const x of ['更新面板', '面板更新', '原神米游社更新面板', '原神我的角色', '绝区零更新面板']) assert.ok(!rules.profileList.test('/' + x));
  assert.ok(!rules.enemyLevel.test('/星铁敌人等级103'));
  assert.ok(!rules.panelHelp.test('/喵喵面板帮助'));
  assert.ok(rules.panelHelp.test('/更换面板帮助'));
});
