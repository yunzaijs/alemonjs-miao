import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coverKey,attachment,editCover} from '../lib/model/miao/panelCover.js';
import {miaoRouteRules} from '../lib/constants/mihoyo.js';
test('面板图管理需游戏前缀、明确编号与确认版本',()=>{
 const re=miaoRouteRules.panelCover;
 for(const cmd of ['/原神上传胡桃面板图','/星铁希儿面板图列表','/原神删除胡桃面板图1','/星铁切换希儿面板图6','/原神确认删除胡桃面板图1 0123456789abcdef'])assert.ok(re.test(cmd),cmd);
 for(const cmd of ['/上传胡桃面板图','/喵喵删除胡桃面板图1','/原神上传胡桃面板图列表','/原神删除胡桃面板图7','/原神确认删除胡桃面板图1','/星铁上传../面板图'])assert.ok(!re.test(cmd),cmd);
 const e={Platform:'qq-bot',BotId:'a'};
 const k=coverKey(e,'gs','胡桃');
 assert.ok(k);
 assert.equal(k,coverKey({Platform:e.Platform,Target:{BotId:'a'}},'gs','胡桃'));
 assert.notEqual(k,coverKey({...e,BotId:'b'},'gs','胡桃'));
 assert.notEqual(k,coverKey({...e,Platform:'discord'},'gs','胡桃'));
 assert.equal(coverKey(e,'sr','胡桃'),'');
 assert.equal(coverKey({...e,BotId:''},'gs','胡桃'),'');
});
test('不下载外部链接、拒绝非图片及超限附件',async t=>{
 let hits=0;
 t.mock.method(globalThis,'fetch',async url=>{
  hits++;
  return new Response('<svg/>',{headers:{'content-length':url.pathname==='/large'?'8000000':'6'}});
 });
 for(const url of ['http://gchat.qpic.cn/a','https://gchat.qpic.cn.invalid/a','https://localhost/a','https://test@gchat.qpic.cn/a','file:///tmp/example'])await assert.rejects(attachment(url));
 assert.equal(hits,0);
 await assert.rejects(attachment('//gchat.qpic.cn/large'),/5 MB/);
 await assert.rejects(attachment('https://gchat.qpic.cn/bad'),/PNG/);
 await assert.rejects(editCover('k','delete','1',''),/无效/);
 assert.equal(hits,2);
});

test('面板图附件通过 jsxp 离线裁切为 960 × 320 JPEG', async t => {
  const png = await readFile(new URL('../src/assets/common/icon.png', import.meta.url));
  t.mock.method(globalThis, 'fetch', async () => new Response(png));
  const cover = await attachment('https://gchat.qpic.cn/cover.png');
  assert.match(cover, /^data:image\/jpeg;base64,/);
  const jpeg = Buffer.from(cover.split(',')[1], 'base64');
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  assert.ok(frame > 0);
  assert.equal(jpeg.readUInt16BE(frame + 5), 320);
  assert.equal(jpeg.readUInt16BE(frame + 7), 960);
});
