import assert from 'node:assert/strict';
import test from 'node:test';
import { damage } from '../lib/model/miao/damage.js';
import { compareVersion } from '../lib/model/miao/damageIndex.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const unit = (id, cons = 6) => ({
  id,
  level: 80,
  cons,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { atk: 2000, atkBase: 1000, hp: 6000, crit_rate: 0.3, crit_dmg: 1, spd: 115, spdBase: 110, break_dmg: 1.4 }
});
const get = (id, rank = 6, mode = '星魂') => damage('sr', unit(id, rank), mode);
const values = (id, rank) => get(id, rank).aid.effects.map(x => x.value);
test('同谐辅助与自身伤害 · 版本、星魂与光锥分离', () => {
  for (const name of ['艾丝妲', '停云', '布洛妮娅', '知更鸟', '星期日', '寒鸦', '刻律德菈', '缇宝', '花火', '驭空']) {
    for (const mode of ['星魂', '星魂光锥']) {
      const text = '/星铁' + name + mode + '辅助 100000320';
      const { character, stance } = miaoRouteRules.srSupport.exec(text).groups;
      assert.equal(character, name);
      assert.equal(stance, mode);
      assert.equal(miaoRouteRules.profileDetail.test(text), false);
    }
  }
  assert.equal(miaoRouteRules.srSupport.test('/星铁黄泉星魂辅助'), false);
});
test('艾丝妲与布洛妮娅 · 弹射段数、号令和单次追击', () => {
  assert.equal(get(1009, 6, '').rows[2].ratio, 250);
  assert.equal(get(1009, 1).rows[2].ratio, 300);
  const b = damage('sr', { ...unit(1101), aidTraces: { command: true } }, '星魂');
  assert.equal(b.rows[0].expected, 2000);
  assert.equal(b.rows[1].expected, 1040);
  assert.equal(get(1101, 3).rows.length, 1);
  assert.match(b.aid.effects[0].label, /2 回合/);
});
test('停云与星期日 · 赐福倍率和蒙福者条件只加给受益者', () => {
  assert.deepEqual(values(1202, 6), ['+50%', '+500 点', '+60%', '+60%', '+50%', '+60 点']);
  assert.equal(values(1202, 3)[2], '+40%');
  assert.equal(values(1313, 5)[2], '+20%');
  assert.equal(values(1313, 6)[2], '+60%');
  assert.equal(get(1313).rows[0].expected, 1300);
});
test('寒鸦 · 基础速度加成独立于面板速度，缺失不代填', () => {
  assert.equal(values(1215, 1)[0], '+23 点');
  assert.equal(values(1215, 2)[0], '+27.4 点');
  assert.equal(values(1215, 6)[2], '+40%');
  const a = unit(1215);
  delete a.combat.spdBase;
  assert.equal(damage('sr', a, '星魂').aid.effects[0].value, '—');
  assert.equal(get(1215).rows[1].normal, 3360);
});
test('知更鸟 · 仅协奏附伤吃穿透和前八次固定暴伤', () => {
  const zero = get(1309, 6, ''),
    one = get(1309, 1),
    six = get(1309);
  assert.equal(one.rows[0].expected, zero.rows[0].expected);
  assert.equal(six.rows[0].expected, zero.rows[0].expected);
  assert.equal(six.rows[1].expected, Math.round(2656 * 1.2 * 0.5 * 1.5 * 1.24 * 7));
  assert.equal(one.rows[1].expected, Math.round(2656 * 1.2 * 0.5 * 1.5 * 1.24 * 2.5));
});
test('刻律德菈 · 军功附伤和终结技各加一次', () => {
  assert.deepEqual(
    get(1412, 4).rows.map(x => x.ratio),
    [100, 480, 60]
  );
  assert.deepEqual(
    get(1412).rows.map(x => x.ratio),
    [100, 480, 360]
  );
  assert.equal(get(1412).rows[2].normal, 11232);
  assert.equal(values(1412, 6)[2], '+30%');
});
test('缇宝 · 结界附伤不递归触发真伤，单目标不叠加相邻', () => {
  const x = get(1403);
  assert.equal(x.rows[0].trueDamage, Math.round((x.rows[0].expected * 0.24) / 1.24));
  assert.equal(x.rows[2].trueDamage, undefined);
  assert.equal(x.rows.at(-1).trueDamage, undefined);
  assert.equal(x.rows.at(-1).ratio, 28.8);
  assert.equal(get(1403, 1).rows.at(-1).ratio, 12);
  assert.equal(x.rows[3].expected, 12783);
  assert.match(damage('sr', { ...unit(1403), talent: { a: 6, e: 10 } }, '星魂'), /终结技等级/);
});
test('花火与驭空 · 版本对照保留星魂，鸣弦只应用自身四魂增伤', () => {
  const x = get(1306);
  assert.equal(x.support.crit, 0.99);
  assert.equal(x.support.points, 5);
  const other = compareVersion(unit(1306), x).otherSupport;
  assert.equal(other.points, 7);
  assert.equal(other.stacks, 4);
  assert.equal(get(1207, 3).rows[0].normal, 1000);
  assert.equal(get(1207, 4).rows[0].normal, 1300);
});

test('阮梅 · 弦外音与结界按对应技能读取，行动延后计四魂', () => {
  const result = damage('sr', unit(1303), '星魂');
  assert.deepEqual(
    result.aid.effects.map(x => x.value),
    ['+32%', '+50%', '+10%', '+25%', '+20%', '+40%', '58%']
  );
  for (const name of ['阮梅', '阮·梅', '阮•梅']) assert.equal(miaoRouteRules.srSupport.exec('/星铁' + name + '星魂套装光锥辅助').groups.character, name);
});
test('星与穹 · 首次战技回点，队友击破加成不回加自身', () => {
  for (const id of [8005, 8006]) {
    const a = unit(id, 1);
    const one = damage('sr', a, '星魂');
    assert.deepEqual(
      one.aid.effects.map(x => x.value),
      ['+30%', '+10 点', '+1 点']
    );
    const four = damage('sr', { ...a, cons: 4 }, '星魂');
    assert.deepEqual(four.rows, one.rows);
    assert.equal(four.aid.effects.at(-1).value, '+25.5%');
  }
  for (const name of ['星·同谐', '穹·同谐', '开拓者·同谐'])
    assert.equal(miaoRouteRules.srSupport.exec('/星铁' + name + '星魂套装光锥辅助').groups.stance, '星魂套装光锥');
});
