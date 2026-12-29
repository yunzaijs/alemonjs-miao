import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRoles,constellationIndex,getConstellations} from '../lib/model/miao/lelaerApi.js';
const a={role:'甲',avg_class:0.6,role_sum:200,c0:90,c1:0,c2:0,c3:0,c4:0,c5:0,c6:10};
const b={...a,role:'乙',avg_class:1,c0:0,c1:100,c6:0};
test('角色分布只采纳完整七档，零命和满命分别解析',()=>{
 assert.deepEqual(normalizeRoles([a,b,null,{...a,role:'旅行者雷'},{...a,c6:null},{...a,c6:0},{...a,role_sum:0}]).map(r=>r.name),['甲','乙']);
 assert.deepEqual(['角色零命','角色满命','角色二命','角色0命','角色命座分布 第2页'].map(constellationIndex),[0,6,2,0,-1]);
});
test('命座排名使用恰好该档的占比，分页共用匿名公开缓存',async t=>{
 let count=0;
 const saved=globalThis.ioRedis;
 t.after(()=>{globalThis.ioRedis=saved});
 const cache=new Map();
 globalThis.ioRedis={get:async k=>cache.get(k),setex:async(k,ttl,v)=>{assert.equal(ttl,3600);cache.set(k,v)}};
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
 count++;assert.equal(new URL(url).pathname,'/ys/getRoleAvg.php');assert.ok(!new Headers(opts.headers).has('cookie'));
 return Response.json({code:200,result:[a,b]});
 });
 const [avg,full]=await Promise.all([getConstellations(-1),getConstellations(6)]);
 assert.equal(avg.rows[0].name,'乙');
 assert.equal(full.rows[0].name,'甲');
 assert.equal((await getConstellations(2)).rows[0].rate,0);
 assert.equal(count,1);
});
