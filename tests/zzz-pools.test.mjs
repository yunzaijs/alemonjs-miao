import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePools, poolPage } from '../lib/model/miao/zzzPools.js';
test('调频按版本精确匹配，自选拆分、同名去重、首发不计复刻', () => {
  const row = '| 频段 | [「扳机」](/agents/a)、[艾莲](/agents/b) | — | 2026-01-01 | 2026-01-15 |';
  const data = parsePools(
    ['## 1.1 版', row, row, row.replace('01-01', '01-16').replace('01-15', '01-31'), '## 1.10 版', row.replace('01-01', '02-01')].join('\n')
  );
  assert.equal(data.rows.length, 6);
  assert.equal(poolPage(data, '1.1', false).total, 4);
  assert.equal(poolPage(data, 'v1.1下半', false).total, 2);
  assert.equal(poolPage(data, '扳机', true).rows[0].count, 3);
  assert.equal(poolPage(data, '', true).total, 2);
  assert.equal(poolPage(data, '未收录', false).total, 0);
});

test('绝区零分级间隔、同日双池、别名、未来和自选', () => {
  const data = parsePools(
    [
      '## 1.0 版',
      '| 双池 | [艾莲](/agents/a)、[「扳机」](/agents/b) | 默认：比利、可琳 | 2026-01-01 | 2026-01-08 |',
      '| 同期 | [悠真](/agents/c) | 比利、可琳 | 2026-01-01 | 2026-01-05 |',
      '| 后期 | [艾莲](/agents/a) | 比利、本 | 2026-01-09 | 2026-01-15 |',
      '| 音擎 | [深海访客](/w-engines.md) | 家政员、含羞恶面 | 2026-01-09 | 2026-01-15 |',
      '| 自选 | [其他](/agents/d) | 绳匠自选 | 2026-01-09 | 2026-01-15 |',
      '| 未来 | [悠真](/agents/c) | 比利、可琳 | 2026-01-16 | 2026-01-25 |'
    ].join('\n')
  );
  const run = q => poolPage(data, q, true, 1, Date.parse('2026-01-14T16:00:00Z'));
  assert.deepEqual(
    run('A级角色').rows.map(r => [r.name, r.count, r.wait]),
    [
      ['可琳', 1, 7],
      ['比利', 2, 0],
      ['本', 1, 0]
    ]
  );
  assert.equal(run('四星武器').total, 2);
  assert.equal(run('S级音擎').total, 1);
  assert.equal(run('五星').total, 4);
  assert.equal(run('鲨鱼妹').total, 2);
  assert.equal(run('比利').total, 2);
  assert.equal(run('比利').rows[1].lower, '默认 A 级');
  assert.equal(run('悠真').rows[0].count, 1);
  assert.equal(run('').total, 1);
});
