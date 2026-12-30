import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {snapshot,gearChanges,autoSnapshot,gearText} from '../lib/model/miao/gearSnapshot.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';

const scope={Platform:'qq',BotId:'bot',UserId:'alice'};
const uid=async()=>'100000001';
const artifact=n=>({pos:1,name:'花',setName:'魔女',rarity:5,level:20,mainKey:'HP',mainName:'生命',mainValue:'4780',icon:'secret',subStats:[{key:'CR',value:String(n)},{key:'CD',value:'22'}]});
const avatar=(id,n)=>({name:'角色'+id,id,icon:'secret',sideIcon:'secret',weapon:{name:'长枪',level:90,affix:1,icon:'secret'},artifacts:[artifact(n)]});
function mock(t){
 const saved=globalThis.ioRedis,db=new Map();
 t.after(()=>{globalThis.ioRedis=saved});
 globalThis.ioRedis={setex:async(k,ttl,v)=>{assert.equal(ttl,60);db.set(k,v)},get:async k=>db.get(k)??null,eval:async(_,n,k,before,next)=>{
 if(k.startsWith('data:alemonjs-miao:confirm:')){const v=db.get(k);db.delete(k);return v}
 if((db.get(k)??'')!==before)return 0;
 if(next)db.set(k,next);else db.delete(k);return 1;
 }};
 return db;
}
test('同等级异词条、装备互换、空槽与未展示角色分别判断',()=>{
 const first=[avatar(1,3),avatar(2,4),avatar(3,8)];
 const second=[avatar(1,4),avatar(2,3)];
 second[0].weapon=undefined;
 const rows=gearChanges(first,second);
 assert.equal(rows[0].changes.length,2);
 const change=rows[0].changes[1];
 assert.notEqual(gearText(change.target,{},false,change.worn),gearText(change.worn,{},false,change.target));
 assert.deepEqual(rows[0].changes[1].holders,['角色2']);
 assert.deepEqual(rows[1].changes[0].holders,['角色1']);
 assert.equal(rows[2].visible,false);
 second[1].artifacts[0].subStats.reverse();
 assert.equal(gearChanges(first,[{...second[1],id:1}])[0].changes.length,0);
});
test('快照按平台、机器人、用户、UID 隔离，确认与版本绑定，不存图片或签名',async t=>{
 const store=mock(t);
 const profile=async uid=>({uid,signature:'secret',updateTime:'12:05',avatars:[avatar(1,1),avatar(2,2)]});
 const run=(op,args='',s=scope,get=uid)=>snapshot(s,get,op,args,profile);
 assert.equal((await run('保存快照','深渊')).list.length,1);
 assert.doesNotMatch(gunzipSync(Buffer.from([...store.values()][0],'base64')).toString(),/secret/);
 for(const k of Object.keys(scope))assert.equal((await run('装备快照','',{...scope,[k]:'other'})).list.length,0);
 assert.equal((await run('装备快照','',scope,async()=>'100000002')).list.length,0);
 const overwrite=await run('保存快照','深渊');
 assert.equal(overwrite.kind,'confirm');
 const del=await run('删除快照','1');
 assert.equal((await run('确认覆盖快照',overwrite.command.split(' ').slice(1).join(' '))).notice,'已覆盖「深渊」');
 assert.equal(typeof await run('确认删除快照',del.command.split(' ').slice(1).join(' ')),'string');
 assert.equal((await run('快照面板','深渊 角色1')).avatars.length,1);
 let counter=0;
 assert.match(await run('保存快照','切号',scope,async()=>String(100000001+counter++)),/切换/);
 const results=await Promise.all([run('保存快照','一'),run('保存快照','二')]);
 assert.equal(results.filter(x=>x.kind==='list').length,1);
 const clear=await run('删除全部快照');
 assert.equal((await run('确认删除快照',clear.command.split(' ').slice(1).join(' '))).list.length,0);
 assert.equal(store.size,0);
});
test('自动更新只保存变更前的配装且仅保留五份',async t=>{
 mock(t);
 await autoSnapshot(scope,{uid:await uid(),updateTime:'时间1',avatars:[avatar(1,1)]},uid);
 const clear=await snapshot(scope,uid,'删除全部快照','');
 assert.equal(clear.kind,'confirm');
 assert.equal((await snapshot(scope,uid,'确认删除快照',clear.command.split(' ').slice(1).join(' '))).baseline,false);
 for(const n of [1,1,2,3,4,5,6,7,7])await autoSnapshot(scope,{uid:await uid(),updateTime:'时间'+n,avatars:[avatar(1,n)]},uid);
 const result=await snapshot(scope,uid,'装备快照','');
 assert.deepEqual(result.list.map(s=>s.at),['时间6','时间5','时间4','时间3','时间2']);
 assert.ok(!miaoRouteRules.gearSnapshot.test('/星铁装备快照'));
});


test('快照覆盖、删除单份和清空共用一次性确认，取消、过期和重放均无效',async t=>{
 const db=mock(t);
 const run=(op,args='')=>snapshot(scope,uid,op,args,async id=>({uid:id,updateTime:'12:05',avatars:[avatar(1,1)]}));
 await run('保存快照','深渊');
 for(const [op,arg] of [['保存快照','深渊'],['删除快照','1'],['删除全部快照','']]){
   for(const expire of [false,true]){
     const ask=await run(op,arg);
     const [action,...rest]=ask.command.split(' ');
     assert.match(ask.command,miaoRouteRules.gearSnapshot);
     assert.match('/原神取消快照操作 '+ask.ticket,miaoRouteRules.gearSnapshot);
     if(expire) db.delete([...db.keys()].find(k=>k.includes(ask.ticket)));
     else assert.match(await run('取消快照操作',ask.ticket),/已取消/);
     assert.match(await run(action.slice(3),rest.join(' ')),/失效/);
     assert.equal((await run('装备快照')).list.length,1);
   }
 }
 const ask=await run('删除全部快照');
 const args=ask.command.split(' ').slice(1).join(' ');
 const result=await Promise.all([run('确认删除快照',args),run('确认删除快照',args)]);
 assert.equal(result.filter(x=>x.kind==='list').length,1);
 assert.equal(result.filter(x=>typeof x==='string'&&x.includes('失效')).length,1);
});
