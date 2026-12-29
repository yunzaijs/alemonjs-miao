import test from 'node:test'
import assert from 'node:assert/strict'
import {miaoRouteRules as rules} from '../lib/constants/mihoyo.js'
import {findAliases,roleAliases,resolveAliasQuery as resolve,scopeKey} from '../lib/model/miao/roleAlias.js'
test('预设名称复用原业务指令，保留游戏、语言、等级、UID 和队伍参数',()=>{
 for(const [cmd,expected] of [
 ['/堂主面板','/原神胡桃面板'],['#原神核桃养成81 90 9 9 9','/原神胡桃养成81 90 9 9 9'],
 ['/史瓦罗资料','/星铁克拉拉资料'],['/星铁最强史瓦罗','/星铁最强克拉拉'],
 ['/喵喵堂主攻略all','/原神胡桃攻略all'],['/日文堂主语音列表','/原神日文胡桃语音列表'],
 ['/hUtAo低血伤害 钟离夜兰 100000001','/原神胡桃低血伤害 钟离夜兰 100000001'],
 ['/史瓦罗排名','/星铁克拉拉排名'],['/胡堂主复刻统计','/原神胡桃复刻统计']
 ])assert.deepEqual(resolve(cmd,[]).map(x=>x.text),[expected],cmd)
 assert.equal(findAliases('Jean','gs',[])[0].name,'琴')
 const role=findAliases('堂主','gs',[])[0]
 assert.ok(roleAliases(role,[]).some(x=>x.alias==='核桃'))
})
test('仅接受原角色槽位，重名时必须指定游戏',()=>{
 const entries=[{game:'gs',name:'胡桃',alias:'小星星'},{game:'sr',name:'克拉拉',alias:'小星星'}]
 assert.equal(resolve('/小星星图鉴',entries).length,2)
 assert.equal(resolve('/星铁小星星图鉴',entries)[0].text,'/星铁克拉拉图鉴')
 for(const s of ['/原神帮助','/星铁堂主养成','/米哈游帮助','/原神绑定uid 100000001','/小星星删除面板备份','/米游社帮助','/原神尘歌壶模数0123456789材料','/喵喵查看副本别名','/原神查看圣遗物别名']){
 assert.equal(resolve(s,entries).length,0,s)
 assert.equal(rules.roleAlias.test(s),false,s)
 }
 assert.notEqual(scopeKey('qq','a'),scopeKey('qq','b'))
 assert.notEqual(scopeKey('qq','a'),scopeKey('web','a'))
})

import {libraryQuery} from '../lib/model/miao/library.js'
test('对比支持自定义和预设，并以角色身份去重',()=>{
 const custom=[{game:'gs',name:'胡桃',alias:'小桃花',custom:true}]
 assert.equal(libraryQuery('/原神角色对比 小桃花 行秋',custom).total,2)
 assert.equal(libraryQuery('/原神角色对比 小桃花 堂主',custom).total,0)
 assert.equal(libraryQuery('/星铁角色对比 史瓦罗 希儿').total,2)
})

import {GS_CHARACTERS} from '../lib/model/miao/characters.js'
import {SR_FACE} from '../lib/assets/character/index.js'
test('每个可展示的预设别名都能以对应游戏前缀解析为角色图鉴',()=>{
 for(const [g,names] of [['gs',new Set(Object.values(GS_CHARACTERS).map(x=>x.name))],['sr',SR_FACE]]){
 const prefix=g==='gs'?'/原神':'/星铁'
 for(const name of names){
 const role=findAliases(name,g,[])[0]
 for(const {alias} of roleAliases(role,[])){
 assert.deepEqual(resolve(prefix+alias+'图鉴',[]).map(h=>h.text),[prefix+name+'图鉴'],alias)
 }
 }
 }
})
