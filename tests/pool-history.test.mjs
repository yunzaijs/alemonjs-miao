import test from 'node:test';
import assert from 'node:assert/strict';
import { poolHistory, historyStatus, poolLines } from '../lib/model/miao/poolHistory.js';
import { firstPool, poolRecords, poolFields } from '../lib/model/miao/poolData.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

test('双游戏逐期核对版本、半期、首 UP 及分页按钮，集录池与普通活动分开', () => {
  for (const game of ['gs', 'sr']) {
    const list = poolRecords(game),
      first = firstPool(game);
    const prefix = game === 'gs' ? '/原神' : '/星铁';
    assert.ok(list.length >= (game === 'gs' ? 118 : 65));
    assert.equal(list.filter(r => r.mix).length, game === 'gs' ? 8 : 0);
    for (const [i, r] of list.entries()) {
      if (i) assert.ok(r.from <= list[i - 1].from);
      const d = poolHistory(prefix + r.version + r.half + '卡池');
      assert.ok(d.shown.some(x => x.row === r));
      assert.ok(d.shown.every(x => x.row.version === r.version && x.row.half === r.half));
      assert.ok(d.actions.flat().length <= 10);
      for (const key of poolFields) {
        for (const n of r[key]) {
          const text = prefix + n + '卡池历史';
          assert.ok(miaoRouteRules.poolHistory.test(text), text);
          if (key.startsWith('char') && !r.mix) assert.equal(first[n], list.findLast(p => !p.mix && (p.char4.includes(n) || p.char5.includes(n))).version);
        }
      }
    }
    const index = poolHistory(prefix + '卡池历史');
    assert.ok(index.shown.every(r => r.groups.every(g => g.key.endsWith('5'))));
    const next = poolHistory(index.actions.flat().find(([title]) => title === '下一页')[1]);
    assert.equal(next.shown[0].row, list[5]);
    assert.equal(poolHistory(prefix + '卡池历史 第999页').shown.at(-1).row, list.at(-1));
  }
  assert.equal(poolHistory('/6.7上半卡池').total, 2);
  assert.equal(poolHistory('/星铁3.8中场卡池').total, 1);
  assert.equal(poolHistory('/原神1.3中场卡池').shown[0].row.char5[0], '刻晴');
});
test('别名、专武和精简查询，只列对应行；保留已有统计、个人与当期入口', () => {
  for (const [cmd, item] of [
    ['/原神堂主卡池历史', '胡桃'],
    ['/星铁卡芙卡专武卡池详情', '只需等待'],
    ['/星铁卡芙卡卡池', '卡芙卡'],
    ['/原神护摩之杖复刻记录', '护摩之杖']
  ]) {
    const d = poolHistory(cmd);
    assert.equal(d.item, item);
    assert.ok(poolLines(d).join('').includes(item));
    if (!d.full) assert.ok(d.shown.every(r => r.groups.every(g => g.names.includes(item))));
  }
  assert.equal(poolHistory('/星铁猫猫卡池历史', [{ game: 'sr', name: '卡芙卡', alias: '猫猫', custom: true }]).item, '赛飞儿');
  assert.equal(poolHistory('/星铁档案测试昵称卡池历史', [{ game: 'sr', name: '卡芙卡', alias: '档案测试昵称', custom: true }]).item, '卡芙卡');
  assert.equal(poolHistory('/原神卡芙卡卡池历史').total, 0);
  for (const cmd of ['/星铁当前卡池', '/星铁本期卡池', '/原神胡桃卡池', '/喵喵复刻统计', '/原神抽卡记录', '/绝区零卡池历史', '/星铁我的卡池', '/星铁活动日历'])
    assert.ok(!miaoRouteRules.poolHistory.test(cmd), cmd);
});
test('以北京时间计算已开记录，预告不能覆盖最近已结束的期数', () => {
  const a = { from: '2025-01-01 00:00:00', to: '2025-01-02 18:00:00' },
    b = { from: '2025-02-01 00:00:00', to: '2025-02-12 00:00:00' };
  assert.match(historyStatus([b, a], Date.parse('2025-01-01T00:00:00+08:00')), /开放期/);
  assert.match(historyStatus([b, a], Date.parse('2025-01-04T10:00:00Z')), /2 天/);
  assert.match(historyStatus([b], Date.parse('2025-01-03T10:00:00Z')), /尚无/);
});
