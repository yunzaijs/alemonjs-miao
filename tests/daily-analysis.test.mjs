import assert from 'node:assert/strict';
import test from 'node:test';
import router from '../lib/router.js';
import { analyzeGacha } from '../lib/model/miao/gachaLog.js';
import { personalMaterials } from '../lib/model/miao/personalMaterials.js';
test('个人素材与分布入口唯一，公共日程归 Mhy', () => {
  const hits = t => router.current[0].children.filter(r => r.regular.test(t)).length;
  for (const t of ['/喵喵我的今日素材', '/喵喵我的明日材料 第2页', '/原神抽卡分析', '/星铁跃迁分析', '/原神出金分布', '/绝区零调频分析', '/绝区零出金分布'])
    assert.equal(hits(t), 1, t);
  for (const text of ['/原神今日素材','/我的今日素材','/原神我的明日材料 第2页','/原神天赋统计']) assert.equal(hits(text), 0);
});
test('同池完整间隔排除首段、尾段，并保留垫抽下界', () => {
  for (const [game, type, rank] of [
    ['gs', 301, 5],
    ['sr', 11, 5],
    ['zzz', 2001, 4]
  ]) {
    const rows = Array.from({ length: 225 }, (_, i) => ({ id: String(i + 1), name: '样例', rankType: [3, 81, 153, 218].includes(i + 1) ? rank : rank - 2 }));
    const a = analyzeGacha(rows, type, game);
    assert.deepEqual([a.samples, a.fiveStarAvg, a.pityLabel, a.best, a.bins], [3, 71.7, '7', 65, [0, 0, 0, 2, 1]]);
    assert.equal(a.fiveStarList.at(-1).partial, true);
    assert.equal(analyzeGacha(rows.slice(0, 2), type, game).pityLabel, '≥2');
    assert.equal(analyzeGacha(rows.slice(0, 3), type, game).fiveStarAvg, 0);
  }
});
test('角色去重，天赋书按系列匹配，已满级武器不推荐', () => {
  const schedule = { label: '周日', domains: [{ study: '太山府', forge: '震雷连山密宫', books: [{ name: '「勤劳」的教导' }], ores: [{ name: '漆黑陨铁' }] }] };
  const a = { name: '胡桃', level: 90, weapon: { name: '护摩之杖', level: 80 } };
  const d = personalMaterials(schedule, [a, a], 99);
  assert.deepEqual([d.characters, d.equipped, d.domains, d.page], [1, 1, 2, 1]);
  a.weapon.level = 90;
  assert.equal(personalMaterials(schedule, [a]).equipped, 0);
});
