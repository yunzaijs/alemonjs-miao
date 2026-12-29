import test from 'node:test';
import assert from 'node:assert/strict';
import {matchTeams} from '../lib/model/miao/abyssTeams.js';
import {originalTalents} from '../lib/model/miao/teamTraining.js';
test('三项技能按 ID 还原顺序，扣除对应命座，旧版原始技能不重复扣除',()=>{
 const ht={name:'胡桃',rank:5,boosted:true,skills:[{id:10463,level:11},{id:10461,level:9},{id:10462,level:13}]};
 assert.deepEqual(originalTalents(ht),[9,10,8]);
 const neuv={name:'那维莱特',rank:3,boosted:true,skills:[{level:13},{level:8},{level:7}]};
 assert.deepEqual(originalTalents(neuv),[10,8,7]);
 assert.deepEqual(originalTalents({...neuv,boosted:false,skills:[{level:10},{level:8},{level:7}]}),[10,8,7]);
 assert.equal(originalTalents({...ht,rank:undefined}),undefined);
 assert.equal(originalTalents({...ht,skills:ht.skills.slice(1)}),undefined);
 assert.equal(originalTalents({...neuv,name:'未知角色'}),undefined);
});
test('同持有数时比较武器与角色较低等级和最高原始天赋，缺项时统一回退',()=>{
 const team=(names,up,down)=>({members:[...names].map(name=>({name})),up,down});
 const candidates=[team('abcd',100,0),team('efgh',98,0),team('ijkl',0,80),team('mnop',0,0)];
 candidates[3].mid=80;
 const roster=[...'abcdefghijklmnop'].map((name,i)=>({name,level:90,weapon:{level:i<4?90:80},talents:[1,2,i<4?5:10]}));
 for(const hard of [false,true]){
 const [first]=matchTeams(candidates,roster,hard);
 assert.equal(first.top.trained,true);
 assert.equal(first.top.members[0].name,'e');
 assert.equal(first.top.levels,4*(80*100+10*1000));
 assert.equal(first.ready,hard?12:8);
 const [fallback]=matchTeams(candidates,roster.map(r=>r.name==='b'?{...r,talents:undefined}:r),hard);
 assert.equal(fallback.top.trained,false);
 assert.equal(fallback.top.members[0].name,'a');
 const [general]=matchTeams(candidates,undefined,hard);
 assert.equal(general.top.members[0].name,'a');
 assert.equal(general.top.trained,false);
 }
});
