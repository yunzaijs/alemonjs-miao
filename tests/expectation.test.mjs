import test from 'node:test';
import assert from 'node:assert/strict';
import { expectation, percent } from '../lib/model/miao/expectation.js';
test('按不同池的模型计算第一抽和已垫保底', () => {
  for (const [pool, rate, hard] of [
    ['原神抽卡', 0.006 * 0.55, 90],
    ['星铁角色', 0.006 * 0.5, 90],
    ['原神武器', 0.007 * 0.375, 80],
    ['星铁光锥', 0.008 * 0.75, 80]
  ]) {
    const command = '/' + pool + '期望 1';
    assert.equal(expectation(command).rows[0].chance, rate);
    const last = expectation(command + ' 已垫' + (hard - 1) + ' 必出').rows[0];
    assert.deepEqual([last.mean, last.chance, last.safe, last.median], [1, 1, 1, 1]);
    assert.equal(typeof expectation(command + ' 已垫' + hard), 'string');
  }
  assert.ok(Math.abs(expectation('/星铁角色期望 1 已垫73 必出').rows[0].chance - 0.066) < 1e-12);
  assert.equal(percent(0.999999), '>99.99%');
});
test('组合期望可加，保底仅一次，目标递增，不提前显示必出', () => {
  const weapon = expectation('/原神精5期望 240 已垫10 必出'),
    role = expectation('/原神2命期望');
  const combo = expectation('/原神2命精5期望 240 已垫10 必出');
  assert.equal(combo.index, 4);
  assert.ok(Math.abs(combo.rows[4].mean - weapon.rows[4].mean - role.rows[2].mean) < 1e-8);
  assert.equal(combo.rows[4].limit, 3 * 180 + 70 + 4 * 160);
  assert.ok(combo.rows.every((x, i) => x.median <= x.safe && x.safe <= x.limit && (!i || x.chance <= combo.rows[i - 1].chance)));
  assert.equal(expectation('/星铁抽卡期望 180').rows[0].chance, 1);
  assert.ok(expectation('/星铁抽卡期望 179').rows[0].chance < 1);
});
