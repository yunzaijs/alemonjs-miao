import test from 'node:test';
import assert from 'node:assert/strict';
import { healing } from '../lib/model/miao/healing.js';
import { healingCone, hasHealingCone } from '../lib/model/miao/healingCone.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

function actor(id, name, affix = 1) {
  return { id, talent: { e: 10, q: 10 }, passiveLevel: 10, weapon: { name, affix }, combat: { hp: 5000, atk: 2000, heal_rate: 0.2, effect_res: 0.6 } };
}
function simulated(a, hp) {
  const x = healingCone(a, hp);
  assert.equal(typeof x, 'object', String(x));
  return healing(a, false, x);
}
test('七种丰饶光锥五档叠影，每档重算并保留面板', () => {
  for (let i = 0; i < 5; i++) {
    const a = actor(1222, '物穰', i + 1);
    const copy = structuredClone(a);
    const boost = [0.12, 0.15, 0.18, 0.21, 0.24][i];
    const skill = simulated(a).heals;
    assert.deepEqual(
      skill.map(x => x.value),
      [Math.round(700 * (1.2 + boost)), Math.round(600 * (1.2 + boost)), 720]
    );
    assert.deepEqual(
      skill.map(x => x.before),
      [840, 720, undefined]
    );
    assert.deepEqual(a, copy);
    assert.equal(healing(a).heals[0].value, 840);
    const post = simulated(actor(1105, '一场术后对话', i + 1)).heals;
    assert.deepEqual(
      post.map(x => x.before),
      [undefined, undefined, 1270]
    );
    assert.equal(post[2].low, Math.round(1058 * (1.2 + boost + 0.5)));
    const all = simulated(actor(1211, '嘿，我在这儿', i + 1));
    assert.equal(all.heals[2].value, Math.round(414 * (1.2 + [0.16, 0.19, 0.22, 0.25, 0.28][i])));
    const cap = simulated(actor(1203, '此时恰好', i + 1));
    assert.equal(cap.cone.bonus, [0.15, 0.18, 0.21, 0.24, 0.27][i]);
    const ratio = [0.02, 0.025, 0.03, 0.035, 0.04][i];
    assert.equal(simulated(actor(1301, '何物为真', i + 1)).extra[0].value, Math.round((5000 * ratio + 800) * 1.2));
    assert.equal(simulated(actor(1110, '暖夜不会漫长', i + 1), 6500).extra[0].value, Math.round(6500 * ratio * 1.2));
    assert.equal(simulated(actor(1217, '惊魂夜', i + 1), 6500).extra[0].value, Math.round(((6500 * (10 + i)) / 100) * 1.2));
  }
});
test('即时治疗不影响持续回复，生命上限提升不吃治疗加成', () => {
  const nat = simulated(actor(1105, '物穰'));
  assert.deepEqual(
    nat.heals.map(x => x.before),
    [966, undefined, 1270]
  );
  const lynx = simulated(actor(1110, '嘿，我在这儿'));
  assert.equal(lynx.heals.at(-1).value, 575);
  assert.equal(lynx.heals.at(-1).before, undefined);
  const a = actor(1203, '此时恰好');
  a.combat.effect_res = 0.25;
  a.healingTrace = true;
  assert.equal(simulated(a).heals.at(-1).value, Math.round(233 * 1.2825));
  delete a.combat.effect_res;
  assert.match(healingCone(a), /抵抗/);
});
test('目标生命使用显式参数或示例，不用治疗者血量，未知光锥不给数值', () => {
  const a = actor(1217, '惊魂夜');
  assert.deepEqual(
    simulated(a).extra.map(x => x.value),
    [480, 720, 960]
  );
  assert.match(healingCone(a, 0), /目标生命/);
  assert.match(healingCone(actor(1217, '物穰'), 4000), /目标生命/);
  assert.match(healingCone(actor(1217, '物穰', 6)), /叠影/);
  assert.equal(hasHealingCone(actor(1217, '未知光锥')), false);
  assert.match(healingCone(actor(1217, '未知光锥')), /没有/);
  const rule = miaoRouteRules.srHealing;
  assert.equal(rule.exec('/星铁藿藿强化光锥治疗量 目标生命6500 100000019').groups.targetHp, '6500');
  for (const cmd of ['/星铁藿藿光锥治疗量 目标生命100000019', '/星铁藿藿光锥治疗量 目标生命0', '/原神藿藿光锥治疗量']) assert.equal(rule.test(cmd), false);
});

test('时节不居按已记录的治疗量折算，不重复治疗加成，不包含生命提升',()=>{
 const a=actor(1110,'时节不居');
 const d=simulated(a);
 assert.equal(d.records.length,d.heals.length-1);
 assert.ok(d.records.every(x=>x.stat!=='max'));
 assert.deepEqual(d.effects.map(x=>x.value),d.records.map(x=>'附加伤害 '+Math.round(x.value*36/100)));
 const calc=healing(a,false,healingCone(a,undefined,6500));
 assert.deepEqual(calc.effects,[{label:'记录治疗 6500',value:'附加伤害 2340'}]);
 assert.match(healingCone(actor(1217,'惊魂夜'),undefined,6500),/时节不居/);
 const rule=miaoRouteRules.srHealing;
 assert.equal(rule.exec('/星铁藿藿强化光锥治疗量 记录治疗6500 100000094').groups.recorded,'6500');
 for(const text of ['记录治疗0','记录治疗100000094','记录治疗5000 目标生命6000'])assert.equal(rule.test('/星铁玲可光锥治疗量 '+text),false);
});
test('忘忧按攻击型终结技和击破特攻判定，伤害和治疗共享同一倍率',async()=>{
 const {damage}=await import('../lib/model/miao/damage.js');
 const a=actor(1222,'唯有香如故');
 assert.equal(healingCone(actor(1217,'唯有香如故')).vulnerable,0);
 assert.match(healingCone(a).label,/未知/);
 a.combat.crit_rate=0.5;
 a.combat.crit_dmg=1.5;
 a.level=80;
 for(const [be,bonus] of [[1.499,0.1],[1.5,0.18]]){
  a.combat.break_dmg=be;
  assert.equal(healingCone(a).vulnerable,bonus);
  const d=damage('sr',a,'光锥');
  assert.ok(d.rows.every(x=>x.vulnerability===bonus));
 }
});
test('丰饶光锥全目录五档叠影有条件说明，回能、行动提前、攻击与回复不混算',async()=>{
 const {readFileSync}=await import('node:fs');
 const items=JSON.parse(readFileSync(new URL('../src/assets/sr/cones.json',import.meta.url))).filter(x=>x.path==='丰饶');
 assert.equal(items.length,16);
 for(const item of items)for(let i=1;i<=5;i++){
  const a=actor(1222,item.name,i);
  const d=simulated(a);
  assert.ok(d.cone.label.length,item.name);
  assert.doesNotMatch(JSON.stringify(d.effects),/NaN|undefined|Infinity/);
  if(!d.cone.bonus)assert.deepEqual(d.heals,healing(a).heals,item.name);
 }
 const values=(name,rank=1)=>simulated(actor(1203,name,rank)).effects.map(x=>x.value);
 assert.deepEqual(values('棺的回响',2),['+3.5 点','+10.5 点','+14 点']);
 assert.deepEqual(values('惊魂夜'),['+2.4%','+12%']);
 assert.deepEqual(values('蕃息'),['+12%']);
 assert.deepEqual(values('梦的蒙太奇'),['+3 点','+6 点']);
});

test('未启用记录折算时不渲染多余数字或输入提示',async()=>{
 const {renderToStaticMarkup}=await import('react-dom/server');
 const {createElement}=await import('react');
 const {default:Card}=await import('../lib/img/views/HealingCard.js');
 const avatar={...actor(1203,'棺的回响'),name:'罗刹',level:80,rarity:5};
 const html=renderToStaticMarkup(createElement(Card,{data:{uid:'100000001',avatar,report:simulated(avatar)}}));
 assert.match(html,/全队速度/);
 assert.doesNotMatch(html,/<\/div>0<\/div>|记录治疗5000/);
});
