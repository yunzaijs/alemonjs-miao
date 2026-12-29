import test from 'node:test';
import assert from 'node:assert/strict';
import { damage } from '../lib/model/miao/damage.js';
import { inspectDamage } from '../lib/model/miao/damageIndex.js';
const actor = (id, name, cone) => ({
  id,
  name,
  level: 80,
  talent: { a: 6, e: 10, q: 10 },
  passiveLevel: 10,
  combat: { atk: 2000, atkBase: 1000, crit_rate: 0.5, crit_dmg: 1.2, spd: 140 },
  weapon: { name: cone, affix: 1 }
});
test('七名追击角色 · 光锥对照保留技能条件和技能序号', () => {
  for (const [id, name, cone, ratios] of [
    [1305, '真理医生', '纯粹思维的洗礼', [100, 150, 240, 270]],
    [1220, '飞霄', '论剑', [100, 200, 700, 110]],
    [1221, '云璃', '落日时起舞', [100, 120, 120, 220, 72]],
    [1222, '灵砂', '直到明天的明天', [100, 80, 150, 75, 75]],
    [1223, '貊泽', '春水初生', [100, 150, 270, 160]],
    [1314, '翡翠', '拂晓之前', [90, 240, 120, 200]],
    [1112, '托帕&账账', '于夜色中', [100, 150, 150, 300, 300]]
  ]) {
    const a = actor(id, name, cone),
      d = damage('sr', a, '光锥'),
      base = damage('sr', a);
    assert.deepEqual(
      d.rows?.map(r => r.ratio),
      ratios,
      name + String(d)
    );
    assert.deepEqual(
      d.rows.map(r => r.baseline),
      base.rows.map(r => r.expected),
      name
    );
    assert.equal(inspectDamage(a, d, ratios.length, []).skill.expected, d.rows.at(-1).expected);
  }
});
test('追击无视防御、强化反击暴伤与负债证明按伤害类型分开结算', () => {
  const doc = damage('sr', actor(1305, '真理医生', '纯粹思维的洗礼'), '光锥');
  assert.deepEqual(
    doc.rows.map(r => r.effectiveDefense),
    [0.5, 0.5, 0.5, 100 / 176]
  );
  const y = damage('sr', actor(1221, '云璃', '落日时起舞'), '光锥');
  assert.deepEqual(
    y.rows.map(r => r.expected > r.baseline),
    [false, false, true, true, true]
  );
  assert.equal(y.rows[3].baseline, 4620);
  const t = actor(1112, '托帕&账账', '于夜色中');
  const rows = damage('sr', t, '光锥').rows;
  assert.equal(rows[1].normal, 2250);
  assert.equal(rows[4].critical, 11025);
  assert.equal(rows[4].expected, rows[4].baseline);
  assert.equal(damage('sr', { ...t, talent: { a: 6, e: 10 } }).rows.length, 3);
  assert.equal(damage('sr', { ...t, talent: { a: 6, q: 10 } }).rows.length, 1);
  assert.equal(damage('sr', actor(1220, '飞霄')).rows.at(-1).normal, 1760);
});

test('只有终结技等级的云璃仍可使用追击光锥', () => {
  const a = actor(1221, '云璃', '落日时起舞');
  const d = damage('sr', { ...a, passiveLevel: undefined, talent: { q: 10 } }, '光锥');
  assert.equal(d.rows.length, 2);
  assert.equal(d.rows[0].critDamage, 2.2);
  assert.ok(d.rows[0].expected > d.rows[0].baseline);
});

test('解形和透支仅按解锁状态改变攻击分类，战技与追击增伤不重复',()=>{
 const f=actor(1220,'飞霄','烦恼着，幸福着');
 const withTrace=damage('sr',{...f,feixiaoTrace:true},'光锥');
 const without=damage('sr',f,'光锥');
 assert.equal(withTrace.rows[2].expected,Math.round(7000*1.3*(1+0.5*1.8)));
 assert.equal(withTrace.rows[2].baseline,Math.round(7000*(1+0.5*1.56)));
 assert.equal(without.rows[2].expected,Math.round(7000*(1+0.5*1.44)));
 assert.equal(withTrace.rows[1].expected,without.rows[1].expected);
 const t=actor(1112,'托帕&账账','于那终点再见');
 const debt=damage('sr',{...t,topazTrace:true},'光锥');
 assert.equal(debt.rows[0].expected,Math.round(1000*1.24*1.5*1.6));
 assert.equal(debt.rows[0].baseline,2400);
 assert.equal(debt.rows[1].expected,Math.round(1500*1.24*1.5*1.6));
 assert.equal(damage('sr',t,'光锥').rows[0].expected,1600);
 assert.match(damage('sr',{...t,topazTrace:true,talent:{a:6}},'光锥'),/战技等级/);
});
test('智识能量上限和王冠增益取各自的倍率列，流光只强化终结技',()=>{
 const jing=name=>damage('sr',actor(1204,'景元',name),'光锥');
 const peace=jing('今日亦是和平的一日');
 assert.ok(peace.rows.every(row=>row.bonus===0.26));
 const moment=jing('片刻，留在眼底');
 assert.deepEqual(moment.rows.map(row=>Math.round(row.bonus*1000)),[0,0,468,0,0]);
 const crown=jing('星火悄然闪耀');
 assert.equal(crown.rows[1].bonus,0.72);
 assert.equal(crown.rows[1].effectiveDefense,100/180);
 assert.equal(jing('当一颗星照亮夜空').rows[0].effectiveDefense,100/168);
 const f=damage('sr',actor(1220,'飞霄','我将，巡征追猎'),'光锥');
 assert.deepEqual(f.rows.map(x=>x.effectiveDefense),[0.5,0.5,100/146,0.5]);
});
