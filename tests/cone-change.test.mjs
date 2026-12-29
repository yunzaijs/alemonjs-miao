import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateGear } from '../lib/model/miao/gearChange.js';
import { parseCone } from '../lib/model/miao/coneChange.js';
const relic = value => ({ pos: 3, setName: '测试', level: 15, mainKey: 'atk', mainName: '攻击力', mainValue: value, subStats: [] });
const actor = {
  name: '希儿',
  id: 1102,
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  combat: { atkBase: 1100, atk: 2300, crit_rate: 0.71, crit_dmg: 1.7, hp: 2100, hpBase: 2100, def: 940, defBase: 940 },
  weapon: { name: '于夜色中', level: 80, affix: 1, promotion: 6 },
  artifacts: [relic('100')]
};
const donor = { ...actor, id: 1002, name: '丹恒', weapon: { name: '星海巡航', affix: 5, level: 80 }, artifacts: [relic('43.2%')] };
const change = t => simulateGear('sr', [actor, donor], actor.name, t);
test('光锥常驻暴击按前后叠影差值计算，区分换叠影与换光锥', () => {
  const raw = JSON.stringify([actor, donor]);
  const a = change('叠影一星海巡航'),
    b = change('满叠星海巡航');
  assert.equal(a.metrics.find(m => m.name === '暴击率').after, '61.0%');
  assert.equal(b.metrics.find(m => m.name === '暴击率').after, '69.0%');
  assert.ok(b.hits[0].after > a.hits[0].after);
  assert.deepEqual(change('丹恒光锥').metrics, b.metrics);
  assert.deepEqual(change('叠5光锥').metrics, [{ name: '暴击率', before: '71.0%', after: '83.0%', delta: '+12.0%' }]);
  assert.equal(JSON.stringify([actor, donor]), raw);
});
test('晋阶前后、常驻攻击、固定攻击与百分比遗器使用换装后的基础值', () => {
  const d = change('叠影三唯有沉默换丹恒躯干');
  const atk = 1100 - 582.12 + 476.28;
  assert.equal(d.metrics.find(m => m.name === '攻击力').after, (atk * (2 + 0.24 + 0.432)).toFixed(1));
  assert.equal(d.swaps.length, 2);
  assert.notDeepEqual(change('70级叠1星海巡航').metrics, change('70+级叠1星海巡航').metrics);
  assert.equal(parseCone('叠影三70+级星海巡航', actor).promotion, 6);
  assert.equal(parseCone('69级星海巡航', actor).promotion, 5);
  assert.match(change('叠6光锥'), /叠影等级/);
  assert.match(change('80+级星海巡航'), /晋阶/);
  assert.match(change('星海巡航换丹恒光锥'), /一次/);
  assert.match(change('无可取代的东西'), /巡猎/);
  assert.match(change('欢迎来到银河城'), /可靠/);
  const unknown = { ...actor, weapon: { name: '于夜色中', affix: 1, level: 70 } };
  assert.match(simulateGear('sr', [unknown], '希儿', '星海巡航'), /晋阶/);
});

import { coneRanks } from '../lib/model/miao/gearChange.js';
import { damage } from '../lib/model/miao/damage.js';
test('希儿叠影逐档重算常驻暴击和速度被动，保留当前档和原面板', () => {
  const a = { ...actor, combat: { ...actor.combat, spd: 160, crit_rate: 0.77 }, weapon: { ...actor.weapon, affix: 3 } };
  const raw = JSON.stringify(a);
  const calc = x => damage('sr', x, '光锥');
  const base = calc(a);
  assert.notEqual(typeof base, 'string', String(base));
  const rows = coneRanks(a, base, calc);
  assert.ok(rows.length >= 3);
  for (let i = 0; i < 5; i++) {
    const manual = calc({ ...a, combat: { ...a.combat, crit_rate: 0.71 + i * 0.03 }, weapon: { ...a.weapon, affix: i + 1 } });
    for (const row of rows) assert.equal(row.hits[i], manual.rows[row.index - 1].expected);
  }
  assert.deepEqual(coneRanks(a, damage('sr', a), calc), []);
  assert.deepEqual(coneRanks(a, base, () => '缺少属性'), []);
  assert.equal(JSON.stringify(a), raw);
});
