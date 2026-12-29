import test from 'node:test';
import assert from 'node:assert/strict';
import { collectRuns, rerunQuery, spanLabel, gapLabel, rerunText } from '../lib/model/miao/rerun.js';
import { poolRecords, instant } from '../lib/model/miao/poolData.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

const now = instant('2026-12-29 12:00:00');
const query = text => rerunQuery(text, [], now);
test('北京时间，只看已开活动。重叠、无缝交接、重复名单合并；间隔从结束时刻计算', () => {
  const row = (half, from, to, mix = false) => ({ version: '4.1', half, from, to, mix, char5: ['角色', '角色'], char4: [], weapon5: [], weapon4: [] });
  const rows = [
    row('上半', '2026-01-01 10:00:00', '2026-01-03 11:59:59'),
    row('中场', '2026-01-03 12:00:00', '2026-01-04 15:00:00'),
    row('下半', '2026-01-04 12:00:00', '2026-01-05 16:00:00'),
    row('上半', '2026-01-06 12:00:00', '2026-01-08 12:00:00', true),
    row('上半', '2026-01-10 15:00:00', '2026-01-12 16:00:00'),
    row('下半', '2026-02-01 12:00:00', '2026-02-20 12:00:00')
  ].reverse();
  const at = t => collectRuns(rows, instant(t)).items[0];
  assert.equal(at('2026-01-01 09:59:59'), undefined);
  assert.equal(at('2026-01-01 10:00:00').wait, null);
  const x = at('2026-01-14 15:59:59');
  assert.equal(x.count, 1);
  assert.equal(x.spans.length, 2);
  assert.equal(x.latest.gap, 4);
  assert.equal(x.wait, 1);
  assert.equal(spanLabel(x.spans[1]), '4.1上半–下半');
  assert.equal(at('2026-01-12 16:00:00').wait, null);
  assert.equal(at('2026-01-12 16:00:01').wait, 0);
});
test('原神常驻切换和角色武器单查，星铁按次数和间隔切换，个人查询不匹配', () => {
  const plain = query('#未复刻5星角色'),
    all = query('/原神未复刻五星角色含常驻');
  assert.ok(plain.total < all.total);
  assert.equal(all.entries[0].name, '刻晴');
  assert.equal(query('/原神刻晴复刻间隔').single.name, '刻晴');
  assert.equal(query('/胡桃复刻间隔').single.count, 4);
  assert.equal(query('/原神堂主复刻').single.name, '胡桃');
  assert.equal(query('/星铁卡芙卡专武UP').single.name, '只需等待');
  assert.equal(query('/星铁不死途复刻统计').single.count, 1);
  assert.ok(query('/星铁不存在复刻间隔').error);
  const stats = query('/星铁复刻统计');
  assert.ok(stats.entries.every((x, i, a) => !i || a[i - 1].count >= x.count));
  assert.ok(stats.actions.flat().some(([, cmd]) => cmd === '/星铁未复刻五星角色'));
  const wait = query('/星铁未复刻四星光锥 第2页');
  assert.equal(wait.offset, 10);
  assert.ok(wait.entries.every((x, i, a) => x.star === 4 && x.equipment && x.wait !== null && (!i || a[i - 1].wait >= x.wait)));
  assert.match(rerunText(wait), /光锥/);
  for (const t of ['/原神复刻统计', '/胡桃复刻统计', '/星铁抽卡统计', '/绝区零复刻统计', '/原神卡池历史', '/星铁卡池详情', '/星铁未复刻4星光锥 第-1页'])
    assert.ok(!rules.rerun.test(t), t);
});
test('全部已收录的普通活动池名称可从排行进入复刻间隔与完整历史', () => {
  for (const g of ['gs', 'sr']) {
    const root = g === 'gs' ? '/原神' : '/星铁';
    for (const item of collectRuns(poolRecords(g), now).items) {
      const cmd = root + item.name + '复刻间隔';
      const d = query(cmd);
      assert.equal(d.single?.name, item.name, cmd);
      const actions = d.actions.flat();
      assert.ok(actions.length <= 10);
      assert.ok(
        actions.every(([, text]) => rules.poolHistory.test(text) || rules.rerun.test(text)),
        cmd
      );
    }
  }
});

test('档案异名归并，旧写法仍能查到全部轮次', () => {
  for (const [prefix, old, name] of [
    ['原神', '流浪晚星', '流浪的晚星'],
    ['星铁', '欢迎来的银河城', '欢迎来到银河城']
  ]) {
    const item = query('/' + prefix + old + '复刻间隔').entries[0];
    assert.equal(item.name, name);
    assert.ok(item.count >= 1);
    assert.deepEqual(item, query('/' + prefix + name + '复刻间隔').entries[0]);
  }
  assert.equal(gapLabel({ gap: 0 }), '间隔 不足 1 天');
});
