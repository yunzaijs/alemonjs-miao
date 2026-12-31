import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {damage} from '../lib/model/miao/damage.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';
const profile=(name,affix=1,yukong=false)=>({
  id:yukong?1207:1306,name:yukong?'驭空':'花火',level:80,
  weapon:{name,affix},talent:{a:6,e:10,q:10},passiveLevel:10,
  combat:{atk:2000,atkBase:1000,crit_rate:0.5,crit_dmg:1,spd:110}
});
const read=(name,yukong=false)=>damage('sr',profile(name,1,yukong),'光锥');
test('同谐全目录按五档叠影生成可见数值，辅助查询只接收已适配角色',()=>{
 const rows=JSON.parse(readFileSync(new URL('../src/assets/sr/cones.json',import.meta.url))).filter(x=>x.path==='同谐');
 assert.equal(rows.length,20);
 for(const c of rows)for(let i=1;i<=5;i++){
   const d=damage('sr',profile(c.name,i),'光锥');
   assert.ok(d.harmony?.length,c.name);
   for(const x of d.harmony)assert.doesNotMatch(x.value,/undefined|NaN|Infinity/);
 }
 for(const q of ['/星铁花火强化光锥辅助 100000066','/星铁驭空辅助效果','/星铁花火基础版辅助']){
   assert.ok(miaoRouteRules.srSupport.test(q),q);
   assert.ok(!miaoRouteRules.profileDetail.test(q));
 }
 for(const q of ['/原神花火辅助','/星铁砂金辅助','/星铁驭空光锥辅助伤害'])assert.ok(!miaoRouteRules.srSupport.test(q),q);
});
test('队友双暴不提高花火自身普攻，全队暴伤可影响梦游鱼',()=>{
 const d=read('游戏尘寰');
 assert.equal(d.support.crit,0.69);
 assert.equal(d.rows[0].expected,d.rows[0].baseline);
 assert.deepEqual(d.harmony.map(x=>x.value),['+10%','+28%','+97%']);
 const flower=read('如果时间是一朵花');
 assert.ok(Math.abs(flower.support.crit-0.8052)<1e-8);
 assert.equal(flower.harmony.at(-1).value,'+128.52%');
 assert.equal(flower.rows[0].expected,1740);
 assert.equal(read('回到大地的飞行').harmony[1].value,'+45%');
 assert.match(read('回到大地的飞行',true),/适配/);
 assert.equal(read('金血铭刻的时代').harmony[0].value,'+54%');
 assert.equal(read('金血铭刻的时代',true).harmony[0].value,'+1 战技点');
});
test('驭空按战技与终结技各自的等级读取，镜中故我区分未知、未达标与临界值',()=>{
 const a=profile('镜中故我',1,true);
 const base=damage('sr',a,'光锥');
 assert.deepEqual(base.yukong,{attack:0.8,rate:0.28,cd:0.65});
 assert.equal(base.harmony.at(-1).value,'未提供');
 a.talent.q=0;
 a.combat.break_dmg=1.4999;
 const lower=damage('sr',a,'光锥');
 assert.equal(lower.yukong.rate,undefined);
 assert.equal(lower.harmony.at(-1).value,'未达标');
 a.combat.break_dmg=1.5;
 assert.equal(damage('sr',a,'光锥').harmony.at(-1).value,'+1 战技点');
 assert.equal(read('镂月裁云之意',true).atk,2100);
 assert.equal(read('镂月裁云之意',true).cd,1);
});
