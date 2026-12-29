import assert from 'node:assert/strict';
import test from 'node:test';
import {setParts} from '../lib/model/miao/equipmentUsageArt.js';
import {exchangeScope,exchangeRecord,matchCards} from '../lib/model/miao/tarotExchange.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';
import {guideRequest} from '../lib/model/miao/characterGuide.js';
import {equipmentUsage,getConstellations} from '../lib/model/miao/lelaerApi.js';

test('交换池隔离群、平台、机器人、频道，匹配双方缺牌并排除相同账号',()=>{
 const make=(...args)=>exchangeScope(...args);
 const args=['qq','bot','guild','channel','alice'];
 const scope=make(...args);
 for(let i=0;i<4;i++)assert.notEqual(scope.key,make(...args.map((x,j)=>i===j?'else':x)).key);
 const self=exchangeRecord(scope,'123456789','小风',[{name:'太阳',count:2,unlocked:true},{name:'星星',count:1,unlocked:true},{name:'月亮',count:0,unlocked:false}]);
 const peer={account:'other',display:'小雨',need:['星星','太阳'],give:['月亮']};
 const list=[peer,{...peer,account:self.account},{...peer,account:'third',give:[]}];
 assert.deepEqual(matchCards(self,list),[{display:'小雨',give:['太阳'],receive:['月亮']}]);
 assert.deepEqual(matchCards(self,list,'星')[0].give,['星星']);
 assert.deepEqual(matchCards(self,list,'天'),[]);
 assert.doesNotMatch(JSON.stringify(self),/123456789|alice/);
 const parse=s=>miaoRouteRules.tarotExchange.exec(s)?.groups;
 assert.equal(parse('/原神圣牌交换 第2页').offer,undefined);
 assert.equal(parse('#喵喵幻想卡片换牌 星星 第3页').offer,'星星');
 assert.equal(parse('/月谕圣牌互换太阳').offer,'太阳');
 assert.equal(parse('/原神圣牌'),undefined);
});
test('配装与命座复用同一份公开数据，筛掉异常比例，保留散搭',async t=>{
 assert.deepEqual(setParts('饰金之梦2+流浪大地的乐团2').map(x=>x.label),['饰金之梦 ×2','流浪大地的乐团 ×2']);
 const saved=globalThis.ioRedis;
 t.after(()=>{globalThis.ioRedis=saved});
 const cache=new Map();
 globalThis.ioRedis={get:async k=>cache.get(k),setex:async(k,ttl,v)=>cache.set(k,v)};
 let calls=0;
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
 calls++;assert.equal(new Headers(opts.headers).has('cookie'),false);
 return Response.json({code:200,result:[{role:'胡桃',role_sum:100,avg_class:0,c0:100,c1:0,c2:0,c3:0,c4:0,c5:0,c6:0,weapon:[{name:'甲',rate:-1},{name:'乙',rate:20},{name:'丙',rate:45},{name:'丁',rate:150}],artifacts_set:[{name:'套装2+套装2',rate:11.2}]}]});
 });
 await getConstellations(0);
 const usage=await equipmentUsage('胡桃');
 assert.deepEqual(usage.weapons.map(x=>x.name),['丙','乙']);
 assert.equal(usage.sets[0].name,'套装2+套装2');
 assert.equal(await equipmentUsage('夜兰'),undefined);
 assert.equal(calls,1);
 assert.equal(guideRequest('/万叶配装统计').name,'枫原万叶');
 assert.equal(guideRequest('/星铁希儿武器使用率'),null);
});
