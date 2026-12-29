import test from 'node:test';
import assert from 'node:assert/strict';
import {damage} from '../lib/model/miao/damage.js';
import {healing} from '../lib/model/miao/healing.js';
import {healingCone,hasHealingCone} from '../lib/model/miao/healingCone.js';
import {hasConeScenario} from '../lib/model/miao/coneBattle.js';
const make=(id,cone,affix=1)=>({
 id,name:({1503:'真珠',1511:'星神★阿哈',8009:'穹·欢愉',8010:'星·欢愉',1501:'火花'})[id],
 weapon:{name:cone,affix},level:80,talent:{a:6,e:10,q:10},elationLevel:10,
 combat:{def:3200,heal_rate:0.25,atk:2300,crit_rate:0.5,crit_dmg:1,elation:0.42}
});
test('真珠以防御力计算治疗，欢愉技光锥单列一份，两个页面共用倍率',()=>{
 for(let i=1;i<=5;i++){
   const a=make(1503,'献给明日的色彩',i);
   const result=healing(a,false,healingCone(a));
   assert.deepEqual(result.heals.map(x=>x.value),[780,780]);
   const extra=300+100*i;
   assert.equal(result.extra[0].value,extra);
   const report=damage('sr',a,'光锥');
   assert.equal(report.elation[0].value,'+'+extra);
   assert.deepEqual(report.elation.slice(-4).map(x=>x.value),['10%','15%','20%','40%']);
   assert.equal(report.rows[0].baseline,2160);
   assert.match(damage('sr',a,'星魂'),/砂金/);
 }
 assert.equal(hasHealingCone(make(1503,'物穰')),false);
 assert.equal(hasHealingCone(make(1501,'献给明日的色彩')),false);
});
test('阿哈的普攻、追加攻击和终结技均按欢愉基数计，战技触发全队无视防御',()=>{
 const a=make(1511,'当第一声「阿哈」响起');
 const result=damage('sr',a,'光锥');
 const plain=damage('sr',a);
 assert.deepEqual(result.rows.map(x=>x.baseline),plain.rows.map(x=>x.expected));
 assert.equal(result.rows[0].expected,Math.round(7535.11*0.5*1.42*(1+100/260)*1.5/1.84));
 assert.deepEqual(result.rows,damage('sr',{...a,combat:{...a.combat,atk:9,quantum_dmg:1}},'光锥').rows);
 assert.equal(hasConeScenario(make(1503,a.weapon.name)),false);
 assert.equal(hasConeScenario(make(8009,a.weapon.name)),false);
});
test('欢愉开拓者两种编号计算八次弹射加均摊，队友增益不进入本人伤害',()=>{
 for(const id of [8009,8010]){
  const a=make(id,'欢愉满溢祝福');
  const result=damage('sr',a,'光锥');
  assert.equal(result.elation[0].value,'+12%');
  assert.ok(result.rows.every(r=>r.expected===r.baseline));
  const expected=Math.round(7535.11*2.2*1.42*2.25*1.5/2).toLocaleString('en-US');
  assert.equal(result.elation.at(-1).value,expected+' → '+expected);
 }
 assert.equal(hasConeScenario(make(1501,'欢愉满溢祝福')),false);
});
