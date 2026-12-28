import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot, compare, ranking } from '../lib/model/miao/planet.js';
test('星布快照去除UID，排名过滤过期和缺失数据，零分有效', () => {
  const p = snapshot({ uid: '123456', name: '甲', at: Date.now(), house: 0, percent: 12.1, neighbors: null });
  assert.equal('uid' in p, false);
  const q = { ...p, name: '乙', 房屋: 10, 收藏: 12.3 };
  assert.match(compare(q, p).join('\n'), /\+0.2 个百分点/);
  const samples = [p, q, { ...q, name: '过期', at: 1 }];
  const rows = ranking(samples, '房屋排名', 15);
  assert.match(rows[1], /乙/);
  assert.match(rows[2], /甲/);
  assert.doesNotMatch(rows.join(''), /过期/);
  assert.match(ranking(samples, '居邻排名', 15)[0], /0 人/);
});
