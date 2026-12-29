import test from 'node:test';
import assert from 'node:assert/strict';
import {damage} from '../lib/model/miao/damage.js';

const actor=(id,name,affix=1)=>({
 id,name:id===1501?'火花':'爻光',level:80,talent:{a:6,e:10,q:10},elationLevel:10,
 weapon:{name,affix},combat:{atk:2400,crit_rate:0.5,crit_dmg:1,elation:0.42}
});
function extract(report,points){
 return report.elation.find(row=>row.label.startsWith(points+' 笑点')).value.split(' → ').map(x=>Number(x.replaceAll(',','')));
}
test('火花的群攻和20次弹射按等级基数与笑点计算，推流与无视防御只影响欢愉伤害',()=>{
 for(const [i,ignore] of [20,24,28,32,36].entries()){
  const a=actor(1501,'欢迎来到银河城',i+1);
  const plain=damage('sr',a),withCone=damage('sr',a,'光锥');
  assert.equal(withCone.rows[0].expected,plain.rows[0].expected);
  for(const points of [20,80]){
   const value=7535.11*5.5*1.42*(1+5*points/(points+240))*1.5;
   assert.deepEqual(extract(withCone,points),[Math.round(value/2),Math.round(value/(2-ignore/100))]);
   assert.equal(extract(plain,points)[0],extract(withCone,points)[0]);
  }
 }
 const result=damage('sr',actor(1501,'花花世界迷人眼'),'光锥');
 assert.equal(extract(result,80)[1],Math.round(7535.11*5.5*1.62*2.25*1.5/1.8));
});
test('爻光5次弹射，凶星低语与光锥易伤相加，不将欢愉易伤用于普攻',()=>{
 const a=actor(1502,'菇菇嘎嘎历险记');
 const report=damage('sr',a,'光锥');
 const base=7535.11*2*1.42*2.25*1.5/2;
 assert.deepEqual(extract(report,80),[Math.round(base*1.16),Math.round(base*1.22)]);
 assert.equal(report.rows[0].expected,Math.round(2400*0.9*0.5*1.5));
 const crit=damage('sr',actor(1502,'当她决定看见'),'光锥');
 assert.equal(extract(crit,80)[1],Math.round(base/1.5*1.16*(1+0.6*1.3)));
});
test('欢愉技等级缺失时保留普通攻击，不借用战技等级，欢愉度未知标明假设',()=>{
 const a=actor(1501,'今日好手气');
 delete a.combat.elation;
 assert.ok(damage('sr',a,'光锥').elation.some(x=>x.label.includes('按 0')&&x.value==='24%'));
 for(const lv of [undefined,0,16,1.5]){
   const r=damage('sr',{...a,elationLevel:lv},'光锥');
   assert.equal(r.rows.length,1);
   assert.equal(r.elation.at(-1).value,'暂不估算');
   assert.ok(!r.elation.some(x=>x.label.includes('单体期望')));
 }
});
