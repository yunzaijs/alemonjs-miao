import assert from 'node:assert/strict';
import test from 'node:test';
import {simulateGear} from '../lib/model/miao/gearChange.js';
const part=(pos,value)=>({pos,setName:'魔女',level:20,rarity:5,mainKey:'FIGHT_PROP_HP',mainName:'生命值',mainValue:'4780',subStats:[{key:'FIGHT_PROP_CRITICAL_HURT',name:'暴击伤害',value:value+'%'}]});
const role=(name,id,cd,atk)=>({id,name,level:90,combat:{atkBase:700,hpBase:15000,hp:32000,atk:1400,cdmg:1.8,cpct:0.6},talent:{a:9,e:9,q:9},weapon:{name:'长枪',stats:[{key:'FIGHT_PROP_BASE_ATTACK',value:String(atk)}]},artifacts:[part(1,cd),part(2,cd)]});
test('同柜换装只修改副本，正反差值、同类型武器与不完整部位',()=>{
 const team=[role('胡桃',10000046,20,600),role('香菱',10000023,30,500)];
 const raw=JSON.stringify(team);
 const d=simulateGear('gs',team,'胡桃','香菱花+羽');
 assert.equal(d.metrics[0].after,'200.0%');
 assert.match(d.swaps[0].after,/暴击伤害30%/);
 assert.ok(d.hits[0].after>d.hits[0].before);
 assert.equal(simulateGear('gs',team,'胡桃','香菱武器').metrics[0].after,'1300.0');
 assert.match(simulateGear('gs',team,'胡桃','香菱花+生之花'),/一次/);
 assert.match(simulateGear('gs',team,'胡桃','香菱冠'),/不完整/);
 assert.match(simulateGear('gs',team,'胡桃','胡桃花'),/另一名/);
 assert.equal(JSON.stringify(team),raw);
});
test('星铁百分比攻击按目标基础攻击换算，非总攻击倍率',()=>{
 const build=(name,id,mainValue)=>({id,name,level:80,combat:{atkBase:1000,atk:2300},artifacts:[{...part(3,10),mainKey:'atk',mainName:'攻击力',mainValue,subStats:[]}]});
 const result=simulateGear('sr',[build('希儿',1102,'10%'),build('克拉拉',1107,'30%')],'希儿','克拉拉躯干');
 assert.equal(result.metrics[0].after,'2500.0');
});
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
import { stageWeapon } from '../lib/model/miao/weaponStage.js';
import { readFileSync } from 'node:fs';
test('图鉴换装与排行所有武器的满级属性一致',()=>{
 const items=JSON.parse(readFileSync('src/assets/gs/weapons.json','utf8'));
 for(const item of items){
  const d=stageWeapon(item,1);
  assert.equal(d.stats[0].value,String(Math.round(item.atk)),item.name);
  if(item.key) assert.equal(d.stats[1].value,item.key==='mastery'?String(Math.round(item.bonus)):(Math.round(item.bonus*10)/10).toFixed(1)+'%',item.name);
 }
});
test('指定武器等级和精炼，前后突破、合并换装、目标 UID 及非法输入',()=>{
 const actor=role('胡桃',10000046,20,600);
 const team=[actor,role('香菱',10000023,30,500)];
 const original=JSON.stringify(team);
 const change=t=>simulateGear('gs',team,'胡桃',t);
 const one=change('精1白缨枪'),five=change('满精白缨枪');
 assert.ok(five.hits[0].after>one.hits[0].after);
 assert.deepEqual(five,change('五精炼白缨枪'));
 assert.match(five.passive,/48%/);
 assert.equal(change('80级精5白缨枪').metrics[0].after,'1155.0');
 assert.equal(change('精5 80+级白缨枪换香菱花').metrics[0].after,'1175.0');
 assert.equal(change('精5 80+级白缨枪换香菱花').swaps.length,2);
 assert.match(change('精6白缨枪'),/1 至 5/);
 assert.match(change('精5铁尖枪'),/不支持/);
 assert.match(change('满精弓藏'),/类型/);
 assert.match(change('79级白缨枪'),/暂支持/);
 for(const cmd of ['白缨枪换香菱武器','香菱武器换白缨枪','白缨枪换白缨枪'])assert.match(change(cmd),/一次/);
 assert.equal(JSON.stringify(team),original);
 actor.weapon=stageWeapon({id:13301,name:'白缨枪',level:90,star:3,key:'cpct'},1,'80');
 assert.equal(change('精炼五武器').swaps[0].after,'白缨枪 Lv.80 · 精5');
 for(const suffix of ['',' 100000001','1234567890']){
  assert.equal(miaoRouteRules.gearChange.exec('/原神胡桃换精5 80+级白缨枪'+suffix)?.groups.changes,'精5 80+级白缨枪');
 }
});
