import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { fetchProfile } from '../lib/model/miao/enka.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
const kafka = {
  name: '卡芙卡',
  id: 1005,
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { atkBase: 1000, atk: 2300, crit_rate: 0.5, crit_dmg: 1.2 },
  weapon: { name: '猎物的视线', affix: 1 }
};
const wind = { name: '桑博', id: 1108, level: 70, passiveLevel: 10, combat: { atk: 2000, wind_dmg: 0.3 } };
const fire = { name: '桂乃芬', id: 1210, level: 80, talent: { e: 10 }, combat: { atk: 2500, fire_dmg: 0.2 } };
const team = [wind, fire];
const a = (2300 * 2.9) / 2,
  b = (2000 * 2.6 * 1.3 * 90) / 190,
  c = (2500 * 2.18208 * 1.2) / 2;
test('战技引爆队友并按各自攻防结算，个人增伤不传给队友，终结技检查行迹', () => {
  const snapshot = structuredClone(team);
  for (const tortureTrace of [false, true]) {
    const actor = { ...kafka, tortureTrace };
    const d = damage('sr', actor, '光锥', '桑博桂乃芬', team);
    const [e, q] = d.rows.slice(-2);
    assert.equal(e.expected, Math.round((a * 1.24 + b + c) * 0.75));
    assert.equal(e.baseline, Math.round((a + b + c) * 0.75));
    assert.equal(e.solo, Math.round(a * 1.24 * 0.75));
    assert.equal(q.expected, Math.round(a * 1.24 + (tortureTrace ? b + c : 0)));
    assert.equal(q.contributions?.length, tortureTrace ? 3 : undefined);
    assert.equal(d.totals[0].expected, Math.round(2300 * 1.6 * 0.5 * 1.6 + (a * 1.24 + b + c) * 0.75));
    assert.equal(inspectDamage(actor, d, 6, team).skill.expected, e.expected);
    assert.equal(damage('sr', actor, '光锥', '桂乃芬桑博', team).rows[5].expected, e.expected);
  }
  assert.deepEqual(team, snapshot);
});
test('目标易伤计入全部来源，未选择角色不参与，缺失或重复展示柜拒绝结算', () => {
  const actor = { ...kafka, weapon: { name: '雨一直下', affix: 1 } };
  const e = damage('sr', actor, '光锥', '桑博', team).rows[5];
  assert.equal(e.expected, Math.round((a + b) * 0.75 * 1.12));
  assert.equal(e.baseline, Math.round((a + b) * 0.75));
  assert.match(damage('sr', actor, '', '桑博', [wind, wind]), /唯一/);
  assert.match(damage('sr', actor, '', '桑博桂乃芬', [wind]), /桂乃芬/);
  assert.match(damage('sr', actor, '', '桑博', [{ ...wind, passiveLevel: 0 }]), /天赋/);
  assert.match(damage('sr', actor, '', '桑博桑博', team), /限一次/);
  assert.match(damage('sr', wind, '', '桂乃芬', team), /仅支持卡芙卡/);
});
test('展示柜识别折磨行迹的编号、名称、等级与冲突', async t => {
  const traces = [
    { name: '折磨', level: 1 },
    { id: '1005101', level: 1 },
    { id: 1005101, level: 0 },
    { name: '折磨', id: 1234, level: 1 }
  ];
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ player: {}, characters: traces.map(x => ({ name: '卡芙卡', level: 80, id: '1005', skill_trees: [x] })) })
  );
  const profile = await fetchProfile('100000003', 'sr');
  assert.deepEqual(
    profile.avatars.map(x => x.tortureTrace),
    [true, true, false, false]
  );
});

const member = (name, id) => ({ ...kafka, name, id, combat: { ...kafka.combat, atk: 2000 } });
const swan = member('黑天鹅', 1307);
const extra = [swan, member('希露瓦', 1103), member('虎克', 1109), member('卢卡', 1111), member('椒丘', 1218)];
test('奥迹自然结算和卡芙卡引爆分开，七层无视防御仅在自然结算生效', () => {
  const single = damage('sr', swan),
    withCone = damage('sr', swan, '光锥');
  const natural = single.rows.filter(x => x.dot);
  assert.deepEqual(
    natural.map(x => x.ratio),
    [252, 276, 324, 840]
  );
  assert.deepEqual(
    natural.map(x => x.effectiveDefense),
    [0.5, 0.5, 100 / 180, 100 / 180]
  );
  assert.deepEqual(
    withCone.rows.map(x => x.baseline),
    single.rows.map(x => x.expected)
  );
  for (const [i, n] of [1, 3, 7, 50].entries()) {
    const report = damage('sr', { ...kafka, tortureTrace: true }, '光锥', '黑天鹅' + n + '层', extra);
    const e = report.rows[5],
      q = report.rows[6];
    assert.equal(e.contributions[1].amount, Math.round(((2000 * natural[i].ratio) / 100) * 0.5 * 0.75));
    assert.equal(q.contributions[1].amount, Math.round(((2000 * natural[i].ratio) / 100) * 0.5));
    assert.ok(natural[i].critical === null);
  }
  assert.equal(damage('sr', kafka, '', '黑天鹅', extra).rows[5].contributions[1].amount, 1890);
});
test('三队友按各自攻击与技能倍率计算，卢卡标为上限，缺少折磨时终结技不带队友', () => {
  const d = damage('sr', kafka, '', '椒丘卢卡希露瓦', extra);
  assert.deepEqual(
    d.rows[5].contributions.slice(1).map(x => x.amount),
    [780, 2535, 1350]
  );
  assert.match(d.notes.join(''), /裂伤.*上限/);
  assert.equal(d.rows[6].contributions, undefined);
  assert.equal(damage('sr', kafka, '', '虎克', extra).rows[5].contributions[1].amount, 488);
  assert.match(damage('sr', kafka, '', '黑天鹅7层黑天鹅', extra), /限一次/);
  assert.match(damage('sr', kafka, '', '黑天鹅2层', extra), /限一次/);
  assert.match(damage('sr', kafka, '', '椒丘卢卡希露瓦虎克', extra), /最多/);
  assert.match(damage('sr', kafka, '', '黑天鹅7层', [{ ...swan, passiveLevel: 0 }]), /天赋/);
});
test('合法组队按钮保留奥迹层数且不超出三个队友，命令保留编号和 UID', async () => {
  const { detonationControls, sources } = await import('../lib/model/miao/dotSources.js');
  const { miaoRouteRules } = await import('../lib/constants/mihoyo.js');
  const all = sources.map(s => s.name);
  const full = detonationControls('希露瓦虎克黑天鹅7层', all);
  assert.equal(full.filter(([label]) => label.startsWith('加入')).length, 0);
  assert.ok(full.some(([, v]) => v === '虎克黑天鹅7层'));
  assert.ok(full.some(([, v]) => v === '希露瓦虎克黑天鹅50层'));
  for (const [, team] of [...full, ...detonationControls('黑天鹅50层', all)]) {
    if (!team) continue;
    const cmd = '/星铁卡芙卡光锥伤害6 ' + team + ' 100000007';
    const m = miaoRouteRules.profileDetail.exec(cmd);
    assert.equal(m?.groups.team, team, cmd);
    assert.equal(m?.groups.index, '6');
  }
  assert.equal(miaoRouteRules.profileDetail.test('/星铁卡芙卡伤害 黑天鹅2层'), false);
});

test('易伤与以太编码同区相加，一次计入卡芙卡和每名队友，光锥对照保留队伍条件', () => {
  const base = { ...kafka, tortureTrace: true, weapon: { name: '雨一直下', affix: 1 } };
  const allies = [{ ...wind, talent: { q: 10 } }, { ...fire, passiveLevel: 10 }, member('椒丘', 1218)];
  const snapshot = structuredClone(allies);
  const state = '桑博桂乃芬椒丘';
  const report = damage('sr', base, '队伍易伤光锥', state, allies);
  const noCone = damage('sr', base, '队伍易伤', state, allies);
  const off = damage('sr', base, '光锥', state, allies);
  assert.deepEqual(
    report.rows.map(r => r.baseline),
    noCone.rows.map(r => r.expected)
  );
  assert.deepEqual(
    noCone.rows.map(r => r.solo),
    damage('sr', base).rows.map(r => r.expected)
  );
  assert.deepEqual(
    report.rows.map(r => Math.round(100 * r.vulnerability)),
    [68, 68, 83, 68, 98, 98, 98]
  );
  assert.deepEqual(
    off.rows.map(r => Math.round(100 * r.vulnerability)),
    Array(7).fill(12)
  );
  const full = a + b + c + 1800;
  assert.equal(report.rows[5].expected, Math.round(full * 0.75 * 1.98));
  assert.equal(report.rows[6].expected, Math.round(full * 1.98));
  assert.equal(report.rows[5].baseline, Math.round(full * 0.75 * 1.86));
  assert.deepEqual(
    report.rows[5].contributions.map(x => x.amount),
    [a, b, c, 1800].map(v => Math.round(v * 0.75 * 1.98))
  );
  assert.equal(inspectDamage(base, report, 6, allies).skill.expected, report.rows[5].expected);
  assert.deepEqual(snapshot, allies);
});
test('椒丘可按层数估算，满层结界只给终结技直伤额外易伤，卢卡终结技按技能等级', () => {
  const j = member('椒丘', 1218);
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const d = damage('sr', { ...j, cons: n > 5 ? 6 : 0 }, '烬煨' + n + '层');
    assert.ok(d.rows.every(r => r.vulnerability === (15 + (n - 1) * 5) / 100));
  }
  assert.match(damage('sr', j, '烬煨6层'), /星魂 6/);
  assert.deepEqual(
    damage('sr', { ...j, cons: 6 }, '满层结界').rows.map(r => Math.round(r.vulnerability * 100)),
    [55, 55, 70, 55]
  );
  const luka = member('卢卡', 1111);
  assert.equal(damage('sr', luka, '终结技后').rows[0].vulnerability, 0.2);
  assert.equal(damage('sr', { ...luka, talent: { q: 1 } }, '终结技后').rows[0].vulnerability, 0.12);
  assert.match(damage('sr', { ...j, talent: {} }, '满层结界'), /终结技等级/);
  assert.match(damage('sr', kafka, '队伍易伤', '桑博', [wind]), /桑博.*终结技等级/);
  assert.match(damage('sr', kafka, '队伍易伤', '桂乃芬', [fire]), /桂乃芬.*天赋等级/);
  assert.match(damage('sr', kafka, '队伍易伤', '虎克', extra), /至少加入/);
});

test('虚无光锥分别结算全队减防、持续易伤、个人无视防御和战技临时攻击',()=>{
  const report=(name,spd=115)=>damage('sr',{...kafka,combat:{...kafka.combat,spd},weapon:{name,affix:1}},'光锥','桑博',team);
  const bath=report('假日浴场大冒险');
  assert.equal(bath.rows[5].expected,Math.round((a+b)*1.1*0.75));
  assert.equal(bath.rows[5].solo,Math.round(a*1.1*0.75));
  const defense=report('决心如汗珠般闪耀');
  assert.equal(defense.rows[5].expected,Math.round((a*200/188+b*190/178)*0.75));
  assert.equal(defense.rows[5].baseline,Math.round((a+b)*0.75));
  const ocean=report('海洋为何而歌');
  assert.equal(ocean.rows[5].expected,Math.round((a+b)*1.3*0.75));
  assert.equal(ocean.rows[0].expected,ocean.rows[0].baseline);
  const memory=report('重塑时光之忆');
  assert.equal(memory.rows[5].expected,Math.round((2500*2.9/1.712+b)*0.75));
  assert.equal(memory.rows[0].effectiveDefense,0.5);
  const world=report('以世界之名');
  assert.equal(world.rows[1].expected,Math.round(2540*1.6*1.24*0.5*1.6));
  assert.equal(world.rows[5].expected,Math.round((a*1.24+b)*0.75));
  assert.equal(world.atk,2300);
  for(const [speed,shred] of [[169.99,16],[170,24]]){
    const d=report('谎言在风中飘扬',speed);
    assert.equal(d.rows[5].expected,Math.round((a*200/(200-shred)+b*190/(190-shred))*0.75));
    assert.equal(d.rows[5].baseline,Math.round((a+b)*0.75));
  }
  assert.match(report('谎言在风中飘扬',0),/速度/);
});
