// 只在本地联调命令中使用同级构建，正式安装仍然解析 peer dependency。
import {registerHooks} from 'node:module';
import {existsSync} from 'node:fs';
const root = new URL('../../alemonjs-mhy/lib/',import.meta.url);
const entry = new URL('index.js',root);
if (!existsSync(entry)) throw new Error('请先在同级 alemonjs-mhy 运行 yarn build');
const shared = new Map(['alemonjs','@alemonjs/db','jsxp','react'].map(name=>[name,import.meta.resolve(name)]));
registerHooks({
 resolve(name,context,next){
  if(name==='alemonjs-mhy')return {url:entry.href,shortCircuit:true};
  const url=shared.get(name);
  return url && context.parentURL?.startsWith(root.href)?{url,shortCircuit:true}:next(name,context);
 }
});
