import test from 'node:test';
import assert from 'node:assert/strict';
import { pullReport } from '../lib/model/miao/pullReport.js';
import { poolRecords } from '../lib/model/miao/poolData.js';
const draw = (id, time, name, rankType = 4, itemType = '角色') => ({ id: String(id), time, name, rankType, itemType });
test('原神与星铁版本明细按上下半分组，无档案时单列，空版本无记录', () => {
  for (const [game, type] of [
    ['gs', 301],
    ['sr', 11]
  ]) {
    const list = poolRecords(game).filter(r => !r.mix);
    const first = list.find(r => r.half === '下半');
    const prev = list.find(r => r.half === '上半' && r.version === first.version);
    const pools = { [type]: [draw(1, first.to, 'A', 5), draw(2, prev.from, 'B'), draw(3, '2099-01-01 12:00:00', 'C')] };
    const all = pullReport(game, pools, '版本统计');
    assert.equal(all.items.find(x => x.title === '未匹配').amount, 1);
    assert.deepEqual(
      all.metrics.map(x => x[1]),
      [3, 1, 2]
    );
    const detail = pullReport(game, pools, first.version + '版本统计');
    assert.equal(detail.items.length, 2);
    assert.equal(pullReport(game, pools, first.version + '上半版本统计').items.length, 1);
    assert.equal(pullReport(game, pools, '99.1版本统计').items.length, 0);
  }
});
test('同池四星间隔、连续三星、重复数和 UP 只使用可匹配记录', () => {
  const r = poolRecords('gs').find(x => !x.mix && x.char4.length);
  const items = [4, 3, 3, 5, 3, 4, 3].map((rank, i) => draw(i + 1, r.from, r.char4[0], rank));
  const d = pullReport('gs', { 301: items }, '原神四星分析', 301);
  assert.deepEqual(
    d.metrics.map(m => m[1]),
    [2, '5.0', 2]
  );
  assert.equal(d.items[0].flag, '重复 1 次');
  assert.match(d.caption, /UP 2 \/ 2/);
  assert.match(pullReport('gs', { 200: items }, '原神常驻四星分析', 200).caption, /暂无可靠/);
});
test('全等级同秒大整数顺序与翻页，记录不重不漏', () => {
  const rows = Array.from({ length: 13 }, (_, i) => draw(90071992547409930n + BigInt(i), '2026-02-01 03:04:05', '测试' + i, 3 + (i % 3), '光锥'));
  const d = pullReport('sr', { 12: rows }, '/星铁光锥全部记录', 12);
  const next = pullReport('sr', { 12: rows }, d.buttons[0][1], 12);
  assert.equal(d.items[0].title, '测试12');
  assert.equal(next.items[0].title, '测试0');
  assert.equal(new Set([...next.items, ...d.items].map(r => r.title)).size, 13);
});
