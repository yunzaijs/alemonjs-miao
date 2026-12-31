import test from 'node:test'
import assert from 'node:assert/strict'
import {miaoRouteRules as rules} from '../lib/constants/mihoyo.js'
import {resolveAliasQuery} from '../lib/model/miao/roleAlias.js'
import {materialPosts,matchesMaterial} from '../lib/model/miao/materialGuide.js'
import {parsePosts} from '../lib/model/miao/postCollection.js'
import {guidePage} from '../lib/model/miao/communityGuide.js'
const entry=(subject,gid=2)=>({
 post:{subject,post_id:'12345',game_id:gid,created_at:123456789},
 image_list:[1,2,3].map(i=>({url:'https://upload-bbs.miyoushe.com/upload/test/'+i+'.png',width:1080,height:1440,format:'png'}))
})
test('原指令、作者编号、分页和材料收集分流',()=>{
 for(const s of ['/原神胡桃突破','/星铁赛飞儿培养all','/原神更新胡桃材料攻略3 第2页','/胡桃突破素材'])assert.ok(rules.materialGuide.test(s),s)
 for(const s of ['/胡桃素材','/胡桃养成','/原神胡桃突破材料收集','/原神我的材料','/星铁我的材料','/胡桃突破4'])assert.ok(!rules.materialGuide.test(s),s)
 assert.ok(rules.updateMaterial.test('/星铁更新克拉拉材料'))
 assert.equal(resolveAliasQuery('/核桃突破',[])[0].text,'/原神胡桃突破')
 assert.equal(resolveAliasQuery('/刷新史瓦罗素材',[])[0].route,'updateMaterial')
})
test('原神不同合集版式、星铁攻略筛选和原始图序',()=>{
 const p=entry('角色素材全解——胡桃')
 for(const [game,source,post,idx] of [
 ['gs',1,p,1],['gs',1,entry('角色养成素材全解——雷电将军'),2],['gs',2,p,0],['gs',3,p,2],
 ['sr',1,entry('角色攻略 希儿 机制/养成/就业解析',6),2],['sr',2,entry('赛飞儿丨材料需求',6),0],['sr',3,entry('赛飞儿角色材料',6),0]]){
 const posts=parsePosts(materialPosts(game,[post],source),source,game,'作者')
 assert.equal(posts[0].images[0].url,post.image_list[idx].url)
 }
 assert.deepEqual(materialPosts('gs',[entry('胡桃',6)],2),[])
 assert.deepEqual(materialPosts('sr',[entry('赛飞儿抽取建议',6)],1),[])
 assert.equal(matchesMaterial('sr','黑塔','大黑塔材料需求'),false)
 assert.equal(matchesMaterial('sr','希儿','希儿机制与养成'),true)
})
test('自动选最新可用作者，缺源和翻页保留正确编号',()=>{
 const collection={posts:parsePosts([entry('角色素材全解——胡桃')],3,'gs','作者'),time:Date.now()}
 const d=guidePage('胡桃',-1,99,3,[1,3],[null,collection])
 assert.equal(d.source,3)
 assert.deepEqual(d.missing,[1])
 assert.equal(d.page,3)
 assert.match(d.original,/3.png$/)
 assert.equal(guidePage('胡桃',0,1,3,[3],[collection]).selected,undefined)
})

test('星铁新版选择最后的升级材料页，跳过装饰条，旧版长图后找材料表',()=>{
 const x=entry('角色攻略 赛飞儿 机制/养成/就业解析',6)
 const page=(width,height)=>({width,height})
 const table=page(1242,1600)
 x.image_list=[page(1068,600),page(1242,1600),page(1242,1600),table,page(1523,306),page(1080,270)]
 assert.equal(materialPosts('sr',[x],1)[0].image_list[0],table)
 const old=page(4026,2774)
 x.image_list=[page(4026,2022),page(4724,2671),page(3780,10274),old]
 assert.equal(materialPosts('sr',[x],1)[0].image_list[0],old)
})
