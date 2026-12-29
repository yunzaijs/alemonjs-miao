import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTeams,matchTeams} from '../lib/model/miao/abyssTeams.js';
test('深渊上下半按头像关联，去重、排除冲突和缺员，优先持有角色',()=>{
 const roles=[...'abcdefghijkl'].map(name=>({name,avatar:name}));
 const team=(ids,up,down)=>({role:[...ids].map(avatar=>({avatar})),up_use_num:up,down_use_num:down});
 const teams=parseTeams([[],[team('abcd',99,0),team('dcba',4,0),team('efgh',0,80),team('ijkl',5,0),team('abce',0,999),team('kkkl',11,0),team('abyz',99,0)]],roles);
 assert.equal(teams.length,4);
 const [popular]=matchTeams(teams);
 assert.equal(popular.top.up,99);
 assert.equal(popular.bottom.down,80);
 const [mine]=matchTeams(teams,roles.slice(4).map(r=>({...r,level:90})));
 assert.equal(mine.ready,8);
 assert.equal(mine.top.up,5);
 assert.equal(mine.bottom.down,80);
 assert.deepEqual(matchTeams(teams.slice(0,1)),[]);
 assert.deepEqual(parseTeams(null),[]);
});
