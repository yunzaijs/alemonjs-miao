import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
// Only read numeric default weights. Never load or execute third-party JavaScript.
const file=join(process.argv[2],'resources/meta-gs/artifact/artis-mark.js');
const raw=readFileSync(file,'utf8').split('export const usefulAttr = {')[1].split('\n}')[0];
const slots=[['hp','atk','def','mastery','recharge'],['hp','atk','def','mastery','dmg','phy'],['hp','atk','def','mastery','cpct','cdmg','heal']];
const rows={};
for(const line of raw.trim().split('\n')){
 const match=/^\s*([^:]+):\s*\{([^}]+)\}/.exec(line);
 if(!match)throw Error(line);
 const name=match[1].replace(/['"]/g,'');
 const weights=Object.fromEntries([...match[2].matchAll(/(\w+):\s*([\d.]+)/g)].map(([,k,v])=>[k,Number(v)]));
 if(Object.keys(weights).length!==10||Object.hasOwn(rows,name))throw Error(name);
 rows[name]=slots.map(keys=>{
 const max=Math.max(...keys.map(k=>weights[k]));
 return keys.filter(k=>max>0&&weights[k]===max);
 });
}
writeFileSync(new URL('../src/assets/gs/mainStats.json',import.meta.url),'{\n'+Object.entries(rows).map(([k,v])=>'  '+JSON.stringify(k)+': '+JSON.stringify(v)).join(',\n')+'\n}\n');
console.log(Object.keys(rows).length);
