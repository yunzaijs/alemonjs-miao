import test from 'node:test';
import assert from 'node:assert/strict';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';
import { abyssMatches } from '../lib/model/miao/gsRoute.js';
test('版本、作者、翻页与个人战绩分离', () => {
  const parse = t => rules.gsAbyssGuide.exec(t)?.groups;
  assert.equal(parse('/更新3.8深渊攻略4').source, '4');
  assert.equal(parse('/原神7.3深渊攻略 来源123 第2页').page, '2');
  for (const x of ['/原神深渊', '/星铁7.3深渊攻略', '/原神7.3深渊攻略5', '/7x3深渊攻略']) assert.equal(parse(x), undefined);
});
test('深境螺旋按完整版本匹配，排除剧诗与重复文章', () => {
  const p = (title, url = title) => ({ title, url, images: [], source: 5, time: 0 });
  const hit = p('【7.3深境螺旋】站位参考');
  assert.deepEqual(abyssMatches([p('17.3深渊'), p('7.30深渊'), p('7.3剧诗新深渊'), p('7.3版本更新'), hit, hit], '7.3'), [hit]);
});
