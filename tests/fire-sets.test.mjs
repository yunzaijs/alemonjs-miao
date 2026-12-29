import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
import { fireSets } from '../lib/model/miao/srEffects.js';
import { fetchProfile } from '../lib/model/miao/enka.js';

const cavalry = [1, 2, 3, 4].map(pos => ({ pos, setName: '荡除蠹灾的铁骑' }));
const pair = setId => [5, 6].map(pos => ({ pos, setId }));
function make(artifacts, be = 2, spd = 145) {
  return {
    id: 1310,
    name: '流萤',
    level: 80,
    talent: { a: 6, e: 10, q: 10 },
    fireModules: { armor: true },
    weapon: { name: '记一位星神的陨落', affix: 1 },
    artifacts,
    combat: { spd, atk: 2000, atkBase: 1000, crit_rate: 0.5, crit_dmg: 1, break_dmg: be }
  };
}
test('铁骑四个不同部位，150% 与 250% 档位只影响超击破', () => {
  for (const [be, ignore] of [
    [1.4999, 0],
    [1.5, 0.1],
    [2.49999, 0.1],
    [2.5, 0.25]
  ]) {
    const a = make(cavalry, be);
    const d = damage('sr', a, '强化套装'),
      base = damage('sr', a, '强化');
    assert.equal(d.burn.ignore, ignore);
    assert.equal(d.burn.total, be);
    assert.equal(d.rows[3].effectiveDefense, 0.5);
    const sb = be < 1.5 ? 0 : (3767.55 * (1 + be) * 1.2 * 4.5) / (2 - ignore);
    assert.equal(d.rows[3].superBreak, Math.round(sb));
    assert.equal(d.rows[3].expected, Math.round(sb + 1500 * (2 + 0.2 * be)));
    assert.equal(d.rows[4].expected, Math.round((sb + 1500 * (2 + 0.2 * be)) / 2));
    assert.deepEqual(d.rows.slice(0, 3), base.rows.slice(0, 3));
  }
});
test('速度 145 含边界，塔利亚计完全燃烧速度，亚空异容所只认进场速度', () => {
  for (const [id, min, gain] of [
    [307, 85, 0.2],
    [330, 145, 0.18]
  ]) {
    const a = make(pair(id), 2, min);
    const d = damage('sr', a, '套装');
    assert.equal(d.burn.measured, 145);
    assert.equal(d.burn.planar, gain);
    assert.equal(damage('sr', make(pair(id), 2, min - 0.01), '套装').burn.planar, 0);
    const detail = inspectDamage(a, d, 4);
    assert.equal(detail.attrs.at(-1).key, 'spd');
    // Speed drops below 145, while the replacement also adds 3.24% crit rate.
    const direct = 2000 * 2.4 * 0.5 * (1 + 0.5324);
    const superHit = 3767.55 * 3 * 1.2 * 4.5 * 0.35 * 0.5;
    assert.equal(detail.matrix[4][1].expected, Math.round(direct + superHit));
    delete a.combat.spd;
    assert.equal(damage('sr', a, '套装').burn.planar, 0);
  }
});
test('铸炼宫与攻击转化先于铁骑判定，光锥基准独立重算', () => {
  const a = make([...cavalry, ...pair(316)], 1.8);
  a.fireModules.core = true;
  const before = damage('sr', a, '强化套装'),
    after = damage('sr', a, '强化套装光锥');
  assert.equal(before.burn.total, 2.36);
  assert.equal(after.burn.total, 2.616);
  assert.equal(after.burn.previousIgnore, 0.1);
  assert.equal(after.burn.ignore, 0.25);
  assert.deepEqual(
    after.rows.map(x => x.baseline),
    before.rows.map(x => x.expected)
  );
  assert.equal(damage('sr', a, '强化').burn.total, 1.96);
});
test('不拼接重复、冲突和错误部位，缺失部位不伪造头部', async t => {
  for (const artifacts of [
    [...cavalry, cavalry[2]],
    cavalry.slice(1),
    [
      { pos: 1, setId: 307 },
      { pos: 2, setId: 307 }
    ],
    [
      { pos: 5, setName: '劫火莲灯铸炼宫', setId: 307 },
      { pos: 6, setId: 307 }
    ]
  ]) {
    assert.equal(fireSets(make(artifacts)), undefined);
    assert.match(damage('sr', make(artifacts), '强化套装'), /穿齐/);
  }
  let slots = [undefined, 2, 3, 4, 5, 6];
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      player: {},
      characters: [{ id: 1310, name: '流萤', level: 80, relics: slots.map(type => ({ type, level: 15, rarity: 5, main_affix: { field: 'hp', value: 100 }, set_id: type >= 5 ? '307' : '119' })) }]
    })
  );
  assert.equal(await fetchProfile('100000012', 'sr'), null);
  slots = slots.slice(1);
  const profile = await fetchProfile('100000012', 'sr');
  const result = fireSets(profile.avatars[0]);
  assert.equal(result.cavalry, false);
  assert.equal(result.planar, 307);
});

function dance(planar, be, spd, cons = 0) {
  return { ...make([...cavalry, ...pair(planar)], be, spd), id: 1321, name: '大丽花', passiveLevel: 10, cons, weapon: { name: '决心如汗珠般闪耀', affix: 1 } };
}
test('大丽花 · 塔利亚和亚空异容所都使用面板速度，不借用流萤终结技', () => {
  for (const [id, bonus] of [
    [307, 0.2],
    [330, 0.18]
  ]) {
    for (const speed of [144.99, 145, 145.01, null]) {
      const a = dance(id, 1.5 - bonus, speed);
      if (speed === null) delete a.combat.spd;
      const d = damage('sr', a, '套装');
      assert.equal(d.dance.planar, speed >= 145 ? bonus : 0);
      assert.equal(d.dance.ignore, speed >= 145 ? 0.1 : 0);
      const keys = inspectDamage(a, d, 5).attrs.map(x => x.key);
      assert.equal(keys.includes('spd'), speed !== null);
      assert.equal(
        inspectDamage(a, d, 3).attrs.some(x => x.key === 'spd'),
        false
      );
      assert.equal(d.burn, undefined);
    }
  }
});
test('大丽花 · 火弱点假设与铁骑档位只作用于超击破，未重复累计常驻属性', () => {
  for (const [be, ignore] of [
    [1.0999, 0],
    [1.1, 0.1],
    [2.0999, 0.1],
    [2.1, 0.25]
  ]) {
    const a = dance(316, be, 115);
    const before = structuredClone(a);
    const raw = damage('sr', a),
      d = damage('sr', a, '套装');
    assert.equal(d.dance.total, Number((be + 0.4).toFixed(8)));
    assert.equal(d.dance.ignore, ignore);
    assert.equal(d.rows[4].superBreak, Math.round((3767.55 * (1 + be + 0.4) * 11.25 * 2) / (1.82 - ignore)));
    assert.equal(raw.rows[2].expected, d.rows[2].expected);
    assert.equal(raw.rows[4].effectiveDefense, d.rows[4].effectiveDefense);
    // 分别核对未舍入的直伤与超击破之和，避免两次舍入后相减产生 1 点误差。
    const direct = (2000 * 1.5) / 1.82;
    const extra = (3767.55 * (1 + be + 0.4) * 11.25 * 2) / (1.82 - ignore);
    assert.equal(d.rows[4].normal, Math.round(direct + extra));
    assert.equal(d.rows[4].critical, Math.round(2 * direct + extra));
    assert.equal(d.rows[4].expected, Math.round(1.5 * direct + extra));
    assert.deepEqual(a, before);
  }
});
test('大丽花 · 六魂、饰品、铁骑和光锥分别计一次，光锥基准保留套装与星魂', () => {
  const a = dance(330, 0.82, 145, 6);
  const d = damage('sr', a, '星魂套装光锥');
  const base = damage('sr', a, '星魂套装');
  assert.equal(d.dance.total, 2.5);
  assert.equal(d.dance.ignore, 0.25);
  assert.equal(d.rows[4].superBreak, Math.round((3767.55 * 3.5 * 22.5 * 2.4 * 1.12 * 1.2) / (2 - 0.18 - 0.12 - 0.25)));
  assert.deepEqual(
    d.rows.map(x => x.baseline),
    base.rows.map(x => x.expected)
  );
  assert.equal(damage('sr', a, '星魂').dance.total, 2.32);
  assert.equal(damage('sr', a, '套装').dance.total, 1);
  delete a.combat.break_dmg;
  assert.match(damage('sr', a, '套装'), /需要有效的击破特攻/);
  assert.equal(damage('sr', a).rows[4].superBreak, undefined);
});

function breakSupport(id, cons = 0) {
  const name = { 1225: '忘归人', 8005: '穹·同谐', 8006: '星·同谐' }[id];
  return { ...make([...cavalry, ...pair(307)], 2, 145), id, name, cons, passiveLevel: 10, weapon: { name: id === 1225 ? '勿忘她的火焰' : '齐颂', affix: 1 } };
}
test('忘归人 · 破韧后强化普攻与终结技，狐祈、削韧效率、铁骑与击破增伤独立核算', () => {
  for (const [cons, efficiency, bonus] of [
    [0, 1, 0],
    [1, 1.5, 0],
    [4, 1.5, 0.2],
    [6, 2, 0.2]
  ]) {
    const a = breakSupport(1225, cons);
    const mode = cons ? '星魂套装' : '套装';
    const d = damage('sr', a, mode + '光锥');
    const before = damage('sr', a, mode);
    assert.equal(d.dance.total, 2.5);
    assert.equal(d.dance.ignore, 0.25);
    for (const [i, cost] of [1, 0.5, 2].entries()) {
      const sb = (3767.55 * 3.5 * cost * efficiency) / (2 - 0.18 - 0.25);
      assert.equal(d.rows[i].superBreak, Math.round(sb * (1 + 0.32 + bonus)));
      assert.equal(before.rows[i].superBreak, Math.round(sb * (1 + bonus)));
      assert.equal(d.rows[i].baseline, before.rows[i].expected);
      assert.equal(d.rows[i].normal, Math.round([2000, 1000, 4000][i] / 1.82 + sb * (1 + 0.32 + bonus)));
    }
  }
});
test('同谐开拓者 · 两种形态分别验证行迹、四魂不回加和六魂段数', () => {
  for (const id of [8005, 8006])
    for (const solo of [false, true])
      for (const toughness of [false, true]) {
        const a = { ...breakSupport(id, 4), harmonyTraces: { solo, toughness } };
        const raw = damage('sr', a, '套装');
        const e4 = damage('sr', a, '星魂套装');
        assert.deepEqual(e4.rows, raw.rows);
        assert.match(e4.notes.join(''), /37.5%/);
        const e6 = damage('sr', { ...a, cons: 6 }, '星魂套装光锥');
        const base = (3767.55 * 3.5 * (solo ? 1.6 : 1)) / 1.75;
        assert.equal(e4.rows[0].superBreak, Math.round(base));
        assert.equal(e4.rows[1].superBreak, Math.round(base * (3 + Number(toughness))));
        assert.equal(e6.rows[1].superBreak, Math.round(base * (4 + Number(toughness))));
        assert.equal(e4.rows[1].ratio, 250);
        assert.equal(e6.rows[1].ratio, 350);
        assert.deepEqual(
          inspectDamage({ ...a, cons: 6 }, e6, 2).attrs.map(x => x.key),
          ['atk', 'crit_rate', 'crit_dmg', 'break_dmg', 'spd']
        );
      }
});
test('缺关键等级时不生成伪超击破，铸炼宫仅按火属性触发', () => {
  for (const id of [1225, 8005, 8006]) {
    const a = breakSupport(id);
    a.artifacts = pair(316);
    assert.equal(!!fireSets(a), id === 1225);
    if (id === 1225) delete a.passiveLevel;
    else delete a.talent.q;
    const d = damage('sr', a);
    assert.ok(d.rows.every(r => r.superBreak === undefined));
    assert.match(d.notes.join(''), /仅列直伤/);
    assert.equal(typeof damage('sr', a, '套装'), 'string');
  }
});
