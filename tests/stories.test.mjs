import test from 'node:test';
import assert from 'node:assert/strict';
import {storySections} from '../lib/model/miao/stories.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';
test('角色故事支持两种结构，跳过无效折叠块及语音',()=>{
 const data=encodeURIComponent(JSON.stringify([{partKey:'main',data:{title:'<b>角色故事1</b>',content:'<p>甲</p><p>乙</p>'}},{partKey:'voiceTab',data:{title:'角色故事2',content:'忽略'}}]));
 assert.deepEqual(storySections({contents:[{text:'data-data="%" data-data="'+data+'"'}]}),[{title:'角色故事1',text:'甲\n乙'}]);
 const component={data:JSON.stringify({list:[{tabName:'角色故事·其一',desc:'<b>段落</b>'}]})};
 assert.deepEqual(storySections({rpg_new_tmp_content:{modules:[{name:'角色故事',components:[component]}]}}),[{title:'角色故事·其一',text:'段落'}]);
 for(const text of ['/原神角色故事 胡桃 往生堂','/星铁角色故事 卡芙卡 第2页'])assert.ok(miaoRouteRules.archive.test(text));
});
