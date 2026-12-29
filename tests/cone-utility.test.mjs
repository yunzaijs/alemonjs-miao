import test from 'node:test';
import assert from 'node:assert/strict';
import {damage} from '../lib/model/miao/damage.js';

function simulate(name,stats={},affix=1){
  const [character,id]=name==='驶向第二次生命'?['飞霄',1220]:['卡芙卡',1005];
  return damage('sr',{name:character,id,level:80,weapon:{name,affix},
    combat:{atk:2400,atkBase:1000,crit_rate:0.7,crit_dmg:1.2,spdBase:115,spd:138,lightning_dmg:0.25,...stats},
    talent:{a:6,e:10,q:10},passiveLevel:10},'光锥');
}
test('驶向第二次生命按基础速度加成，击破无视防御不进入直伤',()=>{
  for(const [value,label] of [[undefined,'缺少击破特攻'],[1.4999,'未达标'],[1.5,'151.8']]){
    const result=simulate('驶向第二次生命',{break_dmg:value});
    assert.deepEqual(result.coneEffects.map(x=>x.value),['20%',label]);
    assert.ok(result.rows.every(x=>x.expected===x.baseline));
  }
});
test('好戏开演只在效果命中达标时计入基础攻击力加成',()=>{
  const report=hit=>simulate('好戏开演',{effect_hit:hit});
  assert.deepEqual(report().rows,report(0.7999).rows);
  assert.equal(report().coneEffects[0].value,'面板未知');
  assert.equal(report(0.8).coneEffects[1].value,'+200');
  assert.ok(report(0.8).rows[0].expected>report(0.7999).rows[0].expected);
  assert.match(simulate('好戏开演',{effect_hit:0.8,atkBase:0}),/基础攻击/);
});
test('游丝每回合一跳，速度叠三层，附加伤害只展示一次',()=>{
  for(let i=0;i<5;i++){
    const result=simulate('只需等待',{},i+1);
    assert.equal(Number(result.coneEffects[0].value),Number((138+115*(4.8+i*0.8)*3/100).toFixed(2)));
    assert.equal(Number(result.coneEffects[1].value),Math.round(2400*(60+i*10)/100*1.25*0.5));
    assert.ok(result.rows.every(x=>x.expected===x.baseline));
  }
  assert.equal(simulate('匿影').coneEffects[0].value,'900');
  assert.equal(simulate('后会有期').coneEffects[0].value,'720');
});
