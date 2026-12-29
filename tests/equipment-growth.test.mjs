import test from 'node:test'
import assert from 'node:assert/strict'
import {equipmentPlan,legacyEquipment,newEquipment} from '../lib/model/miao/equipment.js'
import {miaoRouteRules as rules} from '../lib/constants/mihoyo.js'
const material=n=>['甲','乙','丙'].map(name=>({name,num:n}))
const html=blocks=>'<div data-data="'+encodeURIComponent(JSON.stringify(blocks))+'"></div>'
test('武器新旧词条的总表与分阶数据不重复叠加',()=>{
 const rows=[1,20,40,50,60,70,80,90].map(n=>({name_:n+'级',material:n===90?[]:material(n===1?6:1)}))
 const a=legacyEquipment(html([{partKey:'value',data:{data:rows}}]),false)
 const b=newEquipment([{components:[{component_id:'equipment_growth_info',data:JSON.stringify({list:rows.map(x=>({tab_name:x.name_,materials:x.material}))})}]}])
 for(const info of [a,b]){
 const d={game:'gs',tags:['五星'],info}
 assert.equal(info.materials[0].num,6)
 assert.equal(equipmentPlan(d,'').exp,9064450)
 assert.equal(equipmentPlan(d,'60到90').materials[0].num,3)
 assert.deepEqual(equipmentPlan(d,'20 40').caps,[20])
 assert.deepEqual(equipmentPlan(d,'1 20').materials,[])
 assert.equal(typeof equipmentPlan(d,'80 40'),'string')
 }
})
test('光锥晋阶独立解析，缺阶拒绝给出低估结果',()=>{
 const attr=[20,30,40,50,60,70].map(n=>({name_:n+'级晋阶',material:material(1)}))
 const info=legacyEquipment(html([{partKey:'material',data:{attr}}]),true)
 const d={info,tags:['五星'],game:'sr'}
 assert.equal(equipmentPlan(d,'').exp,995700)
 assert.equal(equipmentPlan(d,'70至80').materials[0].num,1)
 info.stages.pop()
 assert.equal(typeof equipmentPlan(d,''),'string')
 assert.equal(typeof equipmentPlan(d,'90'),'string')
})
test('装备养成与角色养成、图鉴分流',()=>{
 for(const cmd of ['/原神护摩之杖武器养成60到90','/星铁于夜色中光锥计算']){
 assert.ok(rules.equipmentGrowth.test(cmd))
 assert.ok(!rules.growth.test(cmd)&&!rules.weaponWiki.test(cmd))
 }
})
