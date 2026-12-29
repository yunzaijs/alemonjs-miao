import assert from 'node:assert/strict';
import test from 'node:test';
import { enemyValues } from '../lib/model/miao/enemyValues.js';
test('Atlas 曲线与模式倍率分别应用一次', () => {
  const d = enemyValues('无相之火 90级 2人');
  assert.equal(d.hp.text, '255717.9');
  assert.equal(d.atk.text, '12560.7');
  assert.equal(d.buffs.length, 1);
  assert.equal(enemyValues('无相之火生命值90级').hp.text, '170478.6');
  assert.equal(enemyValues('无相之火 12-3').level, 100);
  assert.equal(enemyValues('无相之火 12-3 80级').level, 80);
  assert.match(enemyValues('无相之火 201级'), /范围/);
  assert.match(enemyValues('无相之火 2人 3人'), /人数/);
  assert.match(enemyValues('无相之火 12-3 11-1'), /房间/);
});
