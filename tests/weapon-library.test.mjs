import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryQuery, characterTable } from '../lib/model/miao/library.js';
import { compareWeapons } from '../lib/model/miao/weaponCompare.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const role = {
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
test('同类武器分页、精炼与不可计算条件', () => {
  const saved = JSON.stringify(role);
  const a = compareWeapons([role], '胡桃');
  assert.equal(a.type, '长柄武器');
  const pages = Array.from({ length: a.pages }, (_, i) => compareWeapons([role], '胡桃', 1, i + 1));
  const rows = pages.flatMap(p => p.items);
  assert.equal(new Set(rows.map(x => x.name)).size, a.total);
  assert.ok(rows.length > 30 && rows.every((r, i) => !i || r.one <= rows[i - 1].one));
  assert.equal(rows.find(x => x.current).one, a.current);
  assert.equal(rows.find(x => x.current).five, undefined);
  assert.equal(rows.find(x => x.name === '新手长枪').level, 70);
  assert.ok(!rows.some(x => x.name === '黑剑'));
  const q = Array.from({ length: a.pages }, (_, i) => compareWeapons([role], '胡桃', a.skills, i + 1))
    .flatMap(p => p.items)
    .find(x => x.name === '「渔获」');
  assert.ok(q.five > q.one);
  const burst = compareWeapons([role], '胡桃', 4);
  assert.equal(burst.items.find(x => x.current).one, burst.current);
  const white = rows.find(x => x.name === '白缨枪');
  assert.ok(white.five > white.one);
  assert.equal(white.refinements.length, 5);
  assert.equal(white.refinements[0], white.one);
  assert.equal(white.refinements[4], white.five);
  for (let i = 1; i < 5; i++) assert.ok(white.refinements[i] > white.refinements[i - 1]);
  const charged = pages.flatMap(p => compareWeapons([role], '胡桃', 2, p.page).items).find(x => x.name === '白缨枪');
  assert.equal(charged.one, charged.five);
  assert.equal(charged.refinements, undefined);
  assert.match(compareWeapons([role], '胡桃', 90), /没有/);
  assert.match(compareWeapons([{ ...role, weapon: {} }], '胡桃'), /公开/);
  assert.equal(JSON.stringify(role), saved);
});
test('武器索引与 UID 互不吞位，装备查询继续由原路由接收', () => {
  const route = miaoRouteRules.weaponCompare;
  assert.equal(route.exec('/胡桃武器100000001').groups.index, undefined);
  assert.equal(route.exec('/胡桃武器3 第2页 100000001').groups.page, '2');
  for (const t of ['/胡桃武器使用率', '/星铁希儿武器', '/原神护摩武器详情', '/原神胡桃换香菱武器']) assert.ok(!route.test(t));
});
test('公开图鉴多选与体系、功能过滤，区分自疗与格挡', () => {
  const gs = t => libraryQuery('/原神角色筛选 ' + t);
  assert.deepEqual(
    gs('璃月 火 水 五星')
      .items.map(x => x.role.name)
      .sort(),
    ['胡桃', '夜兰'].sort()
  );
  assert.equal(gs('璃月 女 长枪 突破暴伤').items[0].role.name, '胡桃');
  assert.equal(gs('至冬').items[0].role.name, '达达利亚');
  assert.ok(gs('夜魂 治疗').total > 0);
  const features = n => characterTable('gs').find(x => x.name === n).features.capabilities;
  assert.ok(!features('胡桃').includes('治疗'));
  assert.ok(features('芭芭拉').includes('治疗'));
  assert.ok(features('钟离').includes('护盾'));
  for (const name of ['北斗', '云堇']) assert.ok(!features(name).includes('护盾'));
  assert.match(gs('帮助').hint, /不同类别/);
  assert.match(gs('不存在').hint, /未识别/);
  assert.ok(libraryQuery('/星铁角色筛选 量子 巡猎').items.some(x => x.role.name === '希儿'));
});
