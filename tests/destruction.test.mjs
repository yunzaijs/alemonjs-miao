import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';

function actor(id, ...destructionTraces) {
  return {
    id,
    level: 80,
    cons: 6,
    destructionTraces,
    talent: { a: 6, e: 10, q: 10 },
    passiveLevel: 10,
    combat: { atk: 2000, atkBase: 1000, hp: 4000, hpBase: 2000, crit_rate: 0.4, crit_dmg: 1.5 }
  };
}

test('饮月满魂七段亢心与叱咤逐段验算，第四段起发生扩散', () => {
  const a = actor(1213, '起蛰');
  a.weapon = { name: '秘密誓心', affix: 1 };
  const before = structuredClone(a);
  const d = damage('sr', a, '星魂光锥');
  const sum = (weights, ratio, amp) =>
    Math.round(
      weights.reduce((x, w, i) => x + 2000 * ratio * w * (1 + amp + Math.min(1, 0.2 * i)) * 0.5 * 1.6 * (1 + 0.4 * (1.74 + Math.max(0, i - 2) * 0.12)), 0)
    );
  const main = [0.142, 0.142, 0.142, 0.142, 0.142, 0.142, 0.148];
  assert.equal(d.rows[4].baseline, sum(main, 5, 0));
  assert.equal(d.rows[4].expected, sum(main, 5, 0.2));
  assert.equal(d.rows[5].expected, sum([0, 0, 0, 0.25, 0.25, 0.25, 0.25], 1.8, 0.2));
  assert.equal(
    d.rows[2].expected,
    Math.round([0, 1, 2, 3, 4].reduce((x, i) => x + 2000 * 3.8 * 0.2 * (1.2 + 0.2 * i) * 0.5 * (1 + 0.4 * (1.74 + Math.max(0, i - 2) * 0.12)), 0))
  );
  assert.deepEqual(a, before);
});

test('万敌血仇提高生命后单独判定光锥 500 门槛，一魂使其余目标同步主目标倍率', () => {
  const a = actor(1404, '血祥罩衫');
  a.combat.hp = 7800;
  a.weapon = { name: '血火啊，燃烧前路', affix: 1 };
  const d = damage('sr', a, '星魂光锥');
  assert.equal(d.rows[1].expected, Math.round(7800 * 0.9 * 0.5 * 1.3 * (1 + 0.856 * 1.5)));
  const hit = Math.round(((11700 * 3.1) / 1.85) * 1.6 * (1 + 0.856 * 1.8));
  assert.deepEqual(
    d.rows.slice(3, 5).map(x => x.expected),
    [hit, hit]
  );
  assert.deepEqual(
    damage('sr', a)
      .rows.slice(3, 5)
      .map(x => x.ratio),
    [280, 168]
  );
  assert.deepEqual(
    d.coneEffects.map(x => x.value),
    ['702', '7800', '468']
  );
  delete a.passiveLevel;
  assert.equal(damage('sr', a).rows.length, 5);
});

test('白厄仅变身后叠加天赋攻击力，四魂八层反击，六魂真伤只计算一次', () => {
  const a = actor(1408, '身承炎炬万千', '照见英雄本色');
  const d = damage('sr', a, '星魂');
  assert.equal(d.rows[0].expected, Math.round(3000 * 1.45 * 0.5 * (1 + 0.4 * 1.8)));
  const unit = 3800 * 1.45 * 0.5 * 1.2 * (1 + 0.4 * 2.3);
  assert.equal(d.rows[5].expected, Math.round(unit * 1.6 * 2.6));
  assert.equal(d.rows[6].expected, Math.round(unit * 11.7 * 1.36));
  assert.equal(d.rows[6].trueDamage, Math.round(unit * 11.7 * 0.36));
  assert.equal(d.rows[7].expected, Math.round(unit * 9.6));
  delete a.passiveLevel;
  assert.equal(damage('sr', a).rows.length, 3);
});

test('Saber 分列单体与群体、炉心与普通战技，额外穿透仅终结技', () => {
  const a = actor(1014, '龙之骑士', '星之冠冕');
  const d = damage('sr', a, '星魂');
  assert.deepEqual(
    d.rows.map(x => x.ratio),
    [100, 150, 300, 370, 150, 75, 234, 159, 280, 1380]
  );
  const unit = (2000 / 1.85) * (1 + 0.6 * 2.32);
  assert.equal(d.rows[6].expected, Math.round(unit * 1.2 * 2.34 * 1.6));
  assert.equal(d.rows[9].expected, Math.round(unit * 1.4 * 13.8 * 2.2));
});

test('吉尔伽美什的连携仅用本人倍率，黄金律限定终结技', () => {
  const a = actor(1509, '英雄的孤傲', '王霸的竞逐');
  const d = damage('sr', a, '星魂');
  assert.equal(d.atk, 3800);
  const unit = (3800 / 1.7) * 1.2;
  assert.equal(d.rows[4].expected, Math.round(unit * 22 * 1.4 * (1 + 0.4 * 7.2)));
  assert.equal(d.rows[5].expected, Math.round(unit * 4 * (1 + 0.4 * 4.2)));
  assert.deepEqual(
    d.rows.slice(1, 3).map(x => x.ratio),
    [380, 190]
  );
});
