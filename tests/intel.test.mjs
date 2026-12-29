import test from 'node:test';
import assert from 'node:assert/strict';
import { compareIntel, intelView, profiles } from '../lib/model/miao/intel.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

test('情报题只消费明确的带前缀命令，角色全名与题号分开', () => {
  for (const msg of ['胡桃', '/猜角色', '/情报猜角色', '/米哈游情报猜角色', '/星铁情报作答 刃 @wrong', '/原神情报作答 胡桃\n七七'])
    assert.equal(miaoRouteRules.quiz.test(msg), false, msg);
  const [, prefix, mode, , id] = miaoRouteRules.quiz.exec('/星铁情报作答 三月七 (冰) @ab1234ff');
  assert.deepEqual([prefix, mode, id], ['星铁', '情报作答 三月七 (冰)', 'ab1234ff']);
});
test('相邻月份跨年循环，箭头按年内先后，首UP用整数版本对比较', () => {
  for (const [field, guess, answer, state, arrow] of [
    ['生日', '12-25', '1-3', 'near', '↓'],
    ['生日', '2-20', '2-25', 'near', '↑'],
    ['生日', '3-1', '10-3', 'different', '↑'],
    ['首UP', '1.10', '1.2', 'near', '↓'],
    ['首UP', '1.9', '2.1', 'near', '↑'],
    ['首UP', '2.0', '4.1', 'different', '↑'],
    ['首UP', '', '', 'unknown', ''],
    ['命途', '巡猎', '虚无', 'different', ''],
    ['命途', '虚无', '虚无', 'same', '']
  ]) {
    const result = compareIntel(field, guess, answer);
    assert.deepEqual([result.state, result.arrow], [state, arrow]);
  }
});
test('两款游戏逐角色验证推理过程中始终保留答案，不返回目标资料，终局才公开', () => {
  for (const game of ['gs', 'sr']) {
    const table = profiles(game);
    assert.equal(table.length, new Set(table.map(x => x.name)).size);
    for (const target of table) {
      const names = table
        .filter(x => x !== target)
        .slice(0, 3)
        .map(x => x.name);
      const round = { solution: target.name, guesses: names };
      const open = intelView(game, round, false);
      assert.ok(open.remaining >= 1);
      assert.equal(open.target, undefined);
      assert.equal(open.rows.length, 3);
      assert.ok(open.suggestions.every(n => !names.includes(n)));
      if (open.remaining <= 4) assert.ok(open.suggestions.includes(target.name));
      const end = intelView(game, round, true);
      assert.equal(end.target.name, target.name);
      assert.equal(end.suggestions.length, 0);
      assert.ok(end.target.cells.every(c => c.state === 'same' || c.state === 'unknown'));
    }
  }
  const traveler = profiles('gs').find(x => x.name === '旅行者');
  assert.equal(traveler.values.at(-1), '');
  assert.equal(
    profiles('gs')
      .find(x => x.name === '胡桃')
      .values.at(-2),
    '1.3'
  );
  assert.equal(
    profiles('sr')
      .find(x => x.name === '卡芙卡')
      .values.at(-1),
    '1.2'
  );
});

test('星铁多形态名称在题库、头像和首UP索引之间往返', async () => {
  const { srArtName, srTableName } = await import('../lib/model/miao/srNames.js');
  for (const x of profiles('sr')) assert.equal(srTableName(srArtName(x.name)), x.name);
  assert.equal(srArtName('三月七 (冰)'), '三月七');
  assert.equal(srTableName('三月七·巡猎'), '三月七 (虚数)');
  assert.equal(srTableName('穹·记忆'), '开拓者 (记忆)');
  assert.equal(srArtName('星·毁灭'), '开拓者·毁灭');
  assert.equal(srArtName('三月七 (虚数)'), '仙舟三月七');
  assert.equal(
    profiles('sr')
      .find(x => x.name === '三月七 (冰)')
      .values.at(-1),
    '1.0'
  );
  assert.equal(
    profiles('sr')
      .find(x => x.name === '三月七 (虚数)')
      .values.at(-1),
    ''
  );
});
