import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from '../lib/model/miao/rotation.js';
const party = [10000046, 10000060].map((id, i) => ({
  id,
  name: ['胡桃', '夜兰'][i],
  level: 90,
  cons: 0,
  talent: { a: 8, e: 8, q: 8 },
  combat: { atk: 1700, atkBase: 800, hp: 32000, cpct: 0.6, cdmg: 1.4, mastery: 123, pyroDmg: 0.5, hydroDmg: 0.5 }
}));
const run = s => simulate('gs', party, s, 90);
test('排轴按冷却等待，回能计入上限，连击仅执行一次施法', () => {
  const r = run('排轴1秒 夜兰:2 胡桃:2x5/蒸发+夜兰 夜兰:2回能70');
  assert.deepEqual(
    r.steps.map(x => x.at),
    [0, 1, 18]
  );
  assert.equal(r.duration, 19);
  assert.equal(r.dps, Math.round(r.total / 19));
  assert.match(run('排轴1秒 夜兰:2 胡桃:2 夜兰:2回能69'), /还需 1/);
  assert.match(run('排轴1秒 0@夜兰:2 1@胡桃:2 17@夜兰:2回能70'), /18 秒/);
  assert.match(run('排轴1秒 夜兰:2 胡桃:2x15+夜兰'), /失效/);
  assert.match(run('排轴1秒 夜兰:1 胡桃:2+夜兰'), /未开启/);
  assert.equal(run('排轴0.5秒 夜兰:1 胡桃:2 夜兰:1').duration, 10.5);
  assert.equal(run('夜兰:2 胡桃:2').duration, undefined);
});
test('星铁按行动值合并，等速保持输入顺序，不混入秒伤', () => {
  const sr = [1005, 1108].map((id, i) => ({
    id,
    name: ['卡芙卡', '桑博'][i],
    level: 80,
    cons: 0,
    talent: { a: 6, e: 10, q: 10 },
    passiveLevel: 10,
    combat: { spd: i ? 160 : 100, atk: 3000, crit_rate: 0.5, crit_dmg: 1, hp: 4000, atkBase: 900 }
  }));
  const calc = () => simulate('sr', sr, '排轴2轮 桑博:1 卡芙卡:2 桑博:2', 80);
  const r = calc();
  assert.deepEqual(
    r.steps.map(x => x.at),
    [62.5, 100, 125, 187.5, 200, 250]
  );
  assert.equal(r.av, 250);
  assert.equal(r.dps, undefined);
  assert.equal(r.steps[0].title, r.steps[3].title);
  sr[0].combat.spd = 160;
  assert.equal(calc().steps[0].name, '桑博');
  delete sr[0].combat.spd;
  assert.match(calc(), /速度/);
});
test('战技点按行动结算，溢出、缺点和特殊消耗', () => {
  const party = [1005, 1108].map((id, i) => ({
    id,
    name: ['卡芙卡', '桑博'][i],
    level: 80,
    cons: 0,
    talent: { a: 6, e: 10, q: 10 },
    passiveLevel: 10,
    combat: { spd: 100, atk: 3000, crit_rate: 0.5, crit_dmg: 1, hp: 4000, atkBase: 900 }
  }));
  const run = s => simulate('sr', party, '排轴1轮 战技点' + s, 80);
  assert.match(run('0/5 卡芙卡:2 桑博:1'), /不足/);
  const r = run('5/5 桑博:1 卡芙卡:2x2点-2');
  assert.match(r.steps[0].condition, /溢出 1/);
  assert.match(r.steps[1].condition, /5 → 3/);
  assert.match(run('6/5 桑博:1 卡芙卡:2'), /上限/);
});
