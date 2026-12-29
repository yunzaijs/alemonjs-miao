import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRank,rankedRows,usageChanges} from '../lib/model/miao/lelaerApi.js';
import {parseTeams,matchTeams} from '../lib/model/miao/abyssTeams.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';
test('来源展示分级优先，补齐旅行者，缺少上期数值时不虚构变化',()=>{
 const roles=[{name:'甲',use_rate:12,rank_class:'f'},{name:'乙',use_rate:50},{name:'丙',use_rate:23}];
 const has_list=rankedRows({has_list:roles,result:[[{rank_class:'f',rank_name:'C',list:[roles[0],{name:'旅行者',use_rate:0,use:0}]}],[{...roles[0],use_rate_old:0},{...roles[1],use_rate_old:80},{...roles[2],use_rate_old:null}]]});
 const rank=normalizeRank({has_list});
 assert.equal(rank.data.length,4);
 assert.equal(rank.data.at(-1).name,'旅行者');
 assert.equal(rank.data.find(x=>x.name==='甲').rank_class,'c');
 assert.deepEqual(usageChanges(rank.data).map(x=>[x.name,x.delta]),[['乙',-30],['甲',12]]);
});
test('幽境三路仅使用对应路次，组内十二人不重合，优先个人持有角色',()=>{
 const roles=[...'abcdefghijklmnop'].map(name=>({name,avatar:name}));
 const team=(ids,up,mid,down)=>({role:[...ids].map(avatar=>({avatar})),up_use_num:up,mid_use_num:mid,down_use_num:down});
 const list=[team('abcd',99,0,0),team('efgh',0,88,0),team('ijkl',0,0,77),team('mnop',0,2,0),team('abci',0,990,0)];
 const teams=parseTeams([[],list],roles);
 const [popular]=matchTeams(teams,undefined,true);
 assert.equal(popular.middle.mid,88);
 const [mine]=matchTeams(teams,roles.filter(r=>!'efgh'.includes(r.name)),true);
 assert.equal(mine.ready,12);
 assert.equal(mine.middle.mid,2);
 assert.equal(new Set([mine.top,mine.middle,mine.bottom].flatMap(t=>t.members.map(m=>m.name))).size,12);
 assert.deepEqual(matchTeams([teams[0],teams[2]],undefined,true),[]);
 assert.equal(miaoRouteRules.abyssTeams.test('/原神幽境组队'),false);
 for(const cmd of ['/原神幽境5&6层使用率','/深渊十二层角色使用率','/喵喵深渊使用率变化 第2页','#深渊第11层出场率'])assert.ok(miaoRouteRules.abyssUsage.test(cmd),cmd);
});
