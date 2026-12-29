import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';

function actor() {
  return {
    id: 1304,
    name: '砂金',
    level: 80,
    passiveLevel: 10,
    talent: { a: 6, e: 10, q: 10 },
    weapon: { name: '命运从未公平', affix: 1 },
    combat: { def: 4000, defBase: 1000, crit_rate: 0.5, crit_dmg: 1.2 }
  };
}

test('砂金防御倍率、惊惶、盲注与护盾独立验算', () => {
  const a = actor(),
    d = damage('sr', a);
  assert.deepEqual(
    d.rows.map(x => x.normal),
    [2000, 5400, 500, 3500]
  );
  assert.deepEqual(
    d.rows.map(x => x.expected),
    [3200, 9045, 800, 5600]
  );
  assert.equal(d.shield.value, 1280);
  assert.equal(d.shield.cap, 2560);
  a.combat.atk = 5000;
  a.combat.heal_rate = 0.5;
  assert.deepEqual(damage('sr', a).rows, d.rows);
  assert.deepEqual(damage('sr', a).shield, d.shield);
  a.combat.def = 4002;
  assert.equal(damage('sr', a).shield.cap, 2561);
  delete a.combat.def;
  assert.match(damage('sr', a), /防御力/);
});

test('命运从未公平仅叠加临时效果，替换按基础防御 5.4% 重算', () => {
  const a = actor(),
    d = damage('sr', a, '光锥');
  assert.equal(d.shield.value, 1280);
  assert.equal(d.rows[3].baseline, 5600);
  assert.equal(d.rows[3].expected, 6930);
  const detail = inspectDamage(a, d, 4, []);
  assert.deepEqual(
    detail.attrs.map(x => x.key),
    ['def', 'crit_rate', 'crit_dmg']
  );
  assert.equal(detail.attrs[0].delta, 54);
  assert.equal(detail.matrix[1][0].expected, Math.round(4054 * 1.75 * 0.5 * 1.1 * (1 + 0.4676 * 1.6)));
  a.weapon.affix = 5;
  assert.equal(damage('sr', a, '光锥').rows[3].expected, Math.round(3500 * 1.16 * 1.92));
});

test('存护三月七与杰帕德仅护盾按防御，缺失等级不杜撰数值', () => {
  for (const [id, name, slot, value] of [
    [1001, '三月七 (冰)', 'e', 3040],
    [1104, '杰帕德', 'q', 2400]
  ]) {
    const a = { ...actor(), id, name };
    a.combat.atk = 2000;
    const d = damage('sr', a);
    assert.equal(d.shield.value, value);
    assert.equal(d.shield.cap, undefined);
    assert.equal(d.rows[0].normal, 1000);
    delete a.talent[slot];
    assert.equal(damage('sr', a).shield, undefined);
  }
});

const fullSet = id => [1, 2, 3, 4].map(pos => ({ pos, setId: id }));
test('杠杆按完整防御档位、技能切换与词条替换重算', () => {
  const a = actor();
  a.aventurine = { leverage: true, bingo: true, hot: true };
  for (const [def, buff] of [
    [1600, 0],
    [1699.99, 0],
    [1700, 0.02],
    [3999, 0.46],
    [4000, 0.48],
    [5000, 0.48]
  ]) {
    a.combat.def = def;
    for (const mode of ['', '光锥']) {
      const d = damage('sr', a, mode);
      assert.equal(d.crit, 0.5 + buff);
      assert.equal(d.rows[0].hitRate, d.crit);
    }
  }
  a.combat.def = 3950;
  const d = damage('sr', a);
  assert.equal(inspectDamage(a, d, 4, []).matrix[1][0].expected, Math.round(4004 * 1.75 * 0.5 * (1 + 0.9476 * 1.2)));
  a.combat.crit_rate = 0.88;
  assert.equal(damage('sr', a).crit, 1);
});

test('宾果两份补盾保留精度，隐士护盾与持盾暴伤独立', () => {
  const a = actor();
  a.aventurine = { bingo: true };
  a.artifacts = fullSet(128);
  const base = damage('sr', a),
    full = damage('sr', a, '套装');
  assert.deepEqual(base.shield.bingo, { each: 384, lowest: 768 });
  assert.deepEqual(full.shield.bingo, { each: 468, lowest: 937 });
  assert.deepEqual([full.shield.value, full.shield.cap], [1562, 3123]);
  assert.equal(full.rows[0].expected, Math.round(2000 * (1 + 0.5 * 1.35)));
  a.artifacts.push({ pos: 4, setId: 128 });
  const partial = damage('sr', a, '套装');
  assert.equal(partial.shield.bonus, 0.1);
  assert.equal(partial.cd, base.cd);
  a.artifacts = fullSet(103);
  const knight = damage('sr', a, '套装');
  assert.equal(knight.shield.value, 1536);
  assert.equal(knight.def, 4000);
  a.artifacts[0].setName = '自匿星芒的隐士';
  assert.match(damage('sr', a, '套装'), /圣骑士/);
});

test('星魂模拟逐档启用，未开启保持原面板，光锥基准保留星魂和套装', () => {
  const a = actor();
  a.artifacts = fullSet(128);
  assert.match(damage('sr', a, '星魂'), /星魂/);
  for (let rank = 1; rank <= 6; rank++) {
    a.cons = rank;
    const base = damage('sr', a, '星魂套装'),
      d = damage('sr', a, '星魂套装光锥');
    assert.equal(d.def, rank >= 4 ? 4400 : 4000);
    assert.equal(d.rows[3].ratio, rank >= 4 ? 250 : 175);
    assert.deepEqual(
      d.rows.map(r => r.baseline),
      base.rows.map(r => r.expected)
    );
    const hit = d.def * (rank >= 4 ? 2.5 : 1.75) * 0.5 * (rank >= 2 ? 1.12 : 1) * (rank >= 6 ? 2.5 : 1);
    assert.equal(d.rows[3].expected, Math.round(hit * 1.1 * (1 + 0.5 * (1.2 + 0.2 + 0.15 + 0.4))));
    assert.equal(damage('sr', a).rows[3].ratio, 175);
  }
  delete a.combat.defBase;
  assert.match(damage('sr', a, '星魂'), /基础防御/);
});

test('存护临时防御重算杠杆和单次盾，低血、受击与每百防御独立校验',()=>{
 const sample=actor();
 sample.combat.def=2999;
 sample.aventurine={leverage:true,bingo:true};
 const report=(name,affix=1)=>damage('sr',{...sample,weapon:{name,affix}},'光锥');
 const amber=report('琥珀');
 assert.equal(amber.def,3159);
 assert.equal(amber.shield.before,Math.round(2999*0.24+320));
 assert.equal(amber.shield.value,Math.round(3159*0.24+320));
 assert.equal(amber.shield.bingo.each,Math.round(3159*0.072+96));
 assert.equal(amber.crit,0.8);
 assert.deepEqual(amber.rows.map(x=>x.baseline),damage('sr',sample).rows.map(x=>x.expected));
 assert.equal(report('制胜的瞬间').def,3239);
 const exact=damage('sr',{...sample,combat:{...sample.combat,def:4000,defBase:940},weapon:{name:'制胜的瞬间',affix:1}},'光锥');
 assert.equal(exact.def,4225.6);
 assert.equal(exact.coneEffects[1].value,'+225.6');
 assert.equal(report('织造命运之线').rows[0].bonus,29*0.008);
 sample.combat.def=5000;
 assert.equal(report('织造命运之线').rows[0].bonus,0.32);
 assert.equal(report('这就是我啦！').rows[1].defExtra,3000);
 assert.equal(report('这就是我啦！').rows[0].defExtra,0);
 delete sample.combat.defBase;
 assert.match(report('琥珀'),/基础防御/);
});
test('灼烧、个人盾、恢复、减伤与抗性单列，不混入直伤',()=>{
 const a=actor();
 a.combat.hp=5000;
 a.combat.fire_dmg=0.25;
 const values=name=>damage('sr',{...a,weapon:{name,affix:1}},'光锥').coneEffects.map(x=>x.value);
 assert.deepEqual(values('宇宙市场趋势'),['1000','2000']);
 assert.deepEqual(values('记忆的质料'),['800','12%']);
 assert.deepEqual(values('我们是地火'),['8%','750']);
 assert.deepEqual(values('余生的第一天'),['+8%']);
 assert.deepEqual(values('朗道的选择'),['16%']);
 assert.deepEqual(values('戍御'),['900']);
 assert.deepEqual(values('开疆'),['600']);
});
