import test from 'node:test';
import assert from 'node:assert/strict';
import {damage} from '../lib/model/miao/damage.js';
import {fetchMihomoSR} from '../lib/model/miao/enka.js';
import {srTableName} from '../lib/model/miao/srNames.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';

const make=(id,affix=1)=>({
 id,name:({1505:'绯英',1513:'砂金•戏浪',1506:'银狼LV.999'})[id],
 weapon:{name:'向浪花掷下盛夏',affix},level:80,talent:{a:6,e:10,q:10},
 passiveLevel:10,elationLevel:10,alternateElationLevel:10,
 combat:{atk:2300,crit_rate:0.5,crit_dmg:1,elation:0.42}
});
const expected=(ratio,extra=0)=>Math.round(7535.11*ratio*2.25*(1.42+extra)*1.5/2);
const read=(report,label)=>report.elation.find(x=>x.label.startsWith(label)).value.split(' → ').map(x=>Number(x.replaceAll(',','')));
test('绯英的追击独立于五次弹射，天赋只换算一次暴伤',()=>{
 const a=make(1505),r=damage('sr',a);
 assert.deepEqual(r.rows.slice(-2).map(x=>x.ratio),[760,100]);
 assert.deepEqual(read(r,'80 笑点'),[expected(1.1,.2)]);
 delete a.passiveLevel;
 assert.deepEqual(read(damage('sr',a),'80 笑点'),[expected(1.1)]);
});
test('砂金切换欢愉技才获得潮流，热意独立计算',()=>{
 for(const [i,extra] of [.4,.55,.7,.85,1].entries()){
   const a=make(1513,i+1),r=damage('sr',a,'光锥');
   assert.deepEqual(read(r,'80 笑点'),[expected(2.4),expected(2.4)]);
   for(const [heat,total] of [[10,4.5],[30,8.7]])assert.deepEqual(read(r,heat+' 热意'),[expected(total),expected(total,extra)]);
   delete a.alternateElationLevel;
   assert.ok(!damage('sr',a).elation.some(x=>x.label.includes(' 热意')));
 }
});
test('银狼普通欢愉技不代替强化等级，百段普攻仅用总倍率',async t=>{
 const characters=[[{id:1506420,level:10}],[{id:1506420,level:1},{id:1506421,level:10}]].map(skills=>({id:1506,level:80,skills}));
 t.mock.method(globalThis,'fetch',async()=>Response.json({player:{},characters}));
 const {avatars}=await fetchMihomoSR('100000144');
 assert.equal(avatars[0].elationLevel,undefined);
 assert.equal(avatars[1].elationLevel,10);
 const r=damage('sr',make(1506),'光锥');
 assert.equal(r.rows.at(-1).ratio,240);
 assert.deepEqual(read(r,'80 笑点'),[expected(5.4),expected(5.4,.4)]);
});
test('角色别名兼容，等级中的点只匹配字面量',()=>{
 for(const n of ['银狼LV999','银狼LV.999','砂金·戏浪','砂金•戏浪','绯英'])assert.ok(miaoRouteRules.profileDetail.test('/星铁'+n+'伤害'));
 assert.ok(!miaoRouteRules.profileDetail.test('/星铁银狼LVx999伤害'));
 assert.equal(srTableName('砂金·戏浪'),'砂金•戏浪');
 assert.equal(srTableName('银狼LV999'),'银狼LV.999');
});
