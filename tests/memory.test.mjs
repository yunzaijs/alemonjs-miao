import {test} from 'node:test';
import assert from 'node:assert/strict';
import {damage} from '../lib/model/miao/damage.js';
import {healing} from '../lib/model/miao/healing.js';
import {healingCone,hasHealingCone} from '../lib/model/miao/healingCone.js';
import {hasConeScenario} from '../lib/model/miao/coneBattle.js';

const actor=(id,name,cone,affix=1)=>({id,name,level:80,combat:{hp:5000,atk:2000,crit_rate:0,crit_dmg:1,heal_rate:0.2},
 talent:{a:6,e:10,q:10},weapon:{name:cone,affix}});
test('风堇分开计算本人、其他队友与小伊卡的单次治疗，治疗光锥不跨命途',()=>{
  for(let i=1;i<=5;i++){
    const a=actor(1409,'风堇','故事的下一页',i);
    const raw=[560,700,700,840];
    const result=healing(a,false,healingCone(a));
    assert.deepEqual(result.heals.map(x=>x.before),raw.map(x=>Math.round(x*1.2)));
    assert.deepEqual(result.heals.map(x=>x.value),raw.map(x=>Math.round(x*(1.2+(9+3*i)/100))));
    assert.equal(hasConeScenario(a),false);
  }
  assert.equal(hasHealingCone(actor(1409,'风堇','物穰')),false);
  assert.equal(hasHealingCone(actor(1217,'藿藿','故事的下一页')),false);
});
test('记忆角色区分生命和攻击倍率，开拓者两个编号与名称兼容',()=>{
  for(const [id,name,value] of [[1402,'阿格莱雅',1000],[8007,'穹·记忆',1000],[8008,'星·记忆',1000],[1409,'风堇',1250],[1413,'长夜月',1250],[1415,'昔涟',1250],[1407,'遐蝶',1250]]){
    const a=actor(id,name,'飞向粉色的明天');
    assert.equal(hasConeScenario(a),id>=8007);
    assert.deepEqual(damage('sr',a).rows.map(x=>x.normal),id===1407?[1250,1250]:[value]);
    assert.equal(hasConeScenario({...a,weapon:{name:'胜利只在朝夕间'}}),id===1415||id>=8007);
  }
});
