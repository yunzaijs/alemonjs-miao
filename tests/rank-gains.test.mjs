import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { rankGains } from '../lib/model/miao/rankGains.js';
const gs = {
  name: '胡桃',
  id: 10000046,
  cons: 3,
  rarity: 5,
  level: 90,
  talent: { a: 9, e: 9, q: 9 },
  combat: { mastery: 120, atkBase: 715, atk: 1600, cpct: 0.6, cdmg: 2, hpBase: 15000, hp: 30500, defBase: 900 }
};
const sr = {
  name: '希儿',
  id: 1102,
  cons: 2,
  rarity: 5,
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { atk: 2000, atkBase: 1000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110 }
};
test('胡桃三命加战技，五命加爆发，原始面板不变', () => {
  const raw = JSON.stringify(gs);
  const run = (a, m) => damage('gs', a, m);
  const mode = '低血蒸发';
  const rows = rankGains(gs, run(gs, mode), run);
  assert.ok(rows.length);
  for (const [i, e, q] of [
    [0, 9, 9],
    [1, 12, 9],
    [2, 12, 12]
  ]) {
    const manual = run({ ...gs, talent: { a: 9, e, q } }, mode);
    for (const row of rows) assert.equal(row.hits[i], manual.rows[row.index - 1].expected);
  }
  assert.equal(JSON.stringify(gs), raw);
});
test('希儿逐魂保留再现加速，零魂关闭星魂，未开放档不填零', () => {
  const run = (a, m) => damage('sr', a, m);
  const mode = '星魂再现加速';
  const base = run(sr, mode);
  const rows = rankGains(sr, base, run);
  assert.ok(rows.length);
  for (let cons = 0; cons <= 6; cons++) {
    const manual = run({ ...sr, cons }, cons ? mode : '再现加速');
    for (const row of rows) assert.equal(row.hits[cons], manual.rows.find(r => r.title === row.title)?.expected ?? null);
  }
  assert.deepEqual(rankGains(sr, run(sr, ''), run), []);
  assert.ok(rankGains(sr, base, (a, m) => (a.cons === 4 ? '不支持' : run(a, m))).every(row => row.hits[4] === null));
});
