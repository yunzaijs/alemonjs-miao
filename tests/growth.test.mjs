import test from 'node:test'
import assert from 'node:assert/strict'
import {growth} from '../lib/model/miao/growth.js'
import {miaoRouteRules as rules} from '../lib/constants/mihoyo.js'
test('材料收集与预算分流，支持原指令和帮助',()=>{
 for(const text of ['#刻晴养成81 90 9 9 9','/星铁克拉拉养成75，80，6，9，9，9','/心海计算'])assert.ok(rules.growth.test(text))
 for(const text of ['/原神胡桃养成材料收集','/养成','/尘歌壶模数计算'])assert.ok(!rules.growth.test(text))
 assert.ok(rules.growthHelp.test('#角色养成'))
})
test('原神全量和临界等级差值',()=>{
 const d=growth('gs','胡桃','')
 assert.equal(d.money,5377500)
 assert.equal(d.exp,8362650)
 assert.deepEqual(d.gear,[3988200,6042650,9064450])
 assert.deepEqual(d.rows.map(r=>r.counts),[[168],[46],[1,9,9,6],[36,96,129],[9,63,114],[18],[3]])
 assert.equal(growth('gs','胡桃','20 1 到 21 1').money,20000)
 assert.equal(growth('gs','胡桃','80 90 9 9 9 到 90 90 10 10 10').money,2100000)
})
test('克拉拉按行迹节点逐级累加，光锥仅列经验',()=>{
 const d=growth('sr','克拉拉','')
 assert.equal(d.money,2505500)
 assert.equal(d.exp,5797920)
 assert.deepEqual(d.gear,[597440,796590,995700])
 const step=growth('sr','克拉拉','41 40 1 1 1 1 到 41 40 2 1 1 1')
 assert.equal(step.money,5000)
 assert.deepEqual(step.rows.map(r=>r.counts),[[3],[6]])
 assert.equal(step.exp,0)
})
test('拒绝逆向、越级及超出上限',()=>{
 for(const x of ['50 到 30','10 10 8','91','80 80 2 2 2 1','1 到'])assert.equal(typeof growth('gs','胡桃',x),'string')
 assert.equal(typeof growth('sr','克拉拉','80 80 7'),'string')
})
