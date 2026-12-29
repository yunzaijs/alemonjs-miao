import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGreeting } from '../lib/model/miao/birthdaySource.js';
import { latestGreetings } from '../lib/model/miao/birthdayQuiz.js';
import { characterTable } from '../lib/model/miao/library.js';
import archive from '../src/assets/character/birthdayPosts.json' with { type: 'json' };
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';
import { quiz } from '../lib/model/miao/quiz.js';

const post = {
  uid: '75276539',
  game_id: 2,
  subject: '班尼特“生日”快乐｜今天运气真好',
  created_at: Date.parse('2024-02-28T16:00Z') / 1000,
  post_id: '12345678'
};
const image = { width: 3000, height: 3000, url: 'https://upload-bbs.miyoushe.com/upload/2024/02/29/75276539/test.jpg' };
test('仅取原神官方账号的生日贺图，按北京时间换日，更新仅保留较新的记录', () => {
  const parse = (p = {}, i = {}) => parseGreeting({ post: { ...post, ...p }, image_list: [{ ...image, ...i }] });
  const found = parse();
  assert.equal(found.date, '2024-02-29');
  assert.equal(found.name, '班尼特');
  for (const invalid of [{ uid: '22' }, { game_id: 6 }, { subject: '生日快乐' }, { subject: '班尼特生日快乐攻略' }, { post_id: 'abc' }])
    assert.equal(parse(invalid), undefined);
  for (const invalid of [
    { is_deleted: true },
    { width: 40 },
    { height: 5000 },
    { url: image.url.replace('miyoushe.com', 'miyoushe.com.invalid') },
    { url: image.url.replace('75276539', '1234') }
  ])
    assert.equal(parse({}, invalid), undefined);
  assert.deepEqual(latestGreetings([found, { ...found, date: '2022-02-28' }, found]), [found]);
});
test('档案按名去重且可与本地原神题库交叉匹配', () => {
  assert.equal(archive.length, latestGreetings(archive).length);
  const names = new Set(characterTable('gs').map(x => x.name));
  assert.ok(archive.filter(x => names.has(x.name)).length >= 100);
  for (const row of archive) {
    assert.equal(
      parseGreeting({ post: { ...post, subject: row.name + '生日快乐', post_id: row.post }, image_list: [{ ...image, url: row.url }] }).name,
      row.name
    );
  }
});
test('兼容参考插件原入口，避开生日卡、留影和日期题', async () => {
  for (const text of ['/原神猜生日贺图', '#猜生日贺图', '/喵喵猜生日贺图']) assert.ok(rules.quiz.test(text));
  for (const text of ['/原神生日卡', '/原神领生日', '/原神留影', '生日贺图', '/猜角色']) assert.equal(rules.quiz.test(text), false);
  assert.equal(rules.quiz.exec('/原神生日猜角色')[2], '生日猜角色');
  assert.match(await quiz({}, '/星铁猜生日贺图'), /仅支持原神/);
});
