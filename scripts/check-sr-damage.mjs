// 只读参考目录中的 JSON。运行前先构建当前 Miao。
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { damage, hasSoulScenario } from '../lib/model/miao/damage.js';
import { healing } from '../lib/model/miao/healing.js';
import { tables } from '../lib/model/miao/damageTables.js';
import { srTableName } from '../lib/model/miao/srNames.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

if (!process.argv[2]) throw Error('请提供 miao-plugin/resources 路径');
const root = join(process.argv[2], 'meta-sr', 'character');
const entries = new Map();
for (const [id, table] of Object.entries(tables)) {
  if (!table.character) continue;
  for (const [key, spec, enhanced] of [
    [+id, table, false],
    [table.enhanced?.proId, table.enhanced, true]
  ]) {
    if (!spec) continue;
    if (!Number.isInteger(key) || entries.has(key)) throw Error('无效或重复的角色编号 ' + key);
    entries.set(key, { baseId:+id, name: table.character, enhanced, spec });
  }
}

const seen = new Set();
const missing = [];
const byPath = new Map();
let aidPages = 0, healingPages = 0, healingRanks = 0;
const invalid = [];
const pendingSoul=new Map();
let soulChecks=0, enhancedSoulChecks=0, rankChecks=0;
let reference = 0, calculated = 0, rowCount=0;
for (const file of await readdir(root, { withFileTypes: true })) {
  if (!file.isDirectory()) continue;
  const dir = join(root, file.name);
  const files = await readdir(dir);
  if (!files.includes('data.json')) continue;
  const data = JSON.parse(await readFile(join(dir, 'data.json'), 'utf8'));
  const id = Number(data.id);
  if (!Number.isInteger(id) || seen.has(id)) throw Error('参考编号异常 ' + file.name);
  seen.add(id);
  if (files.includes('calc.js')) reference++;
  const item = entries.get(id);
  if (!item) {
    missing.push(file.name);
    const path = data.weapon ?? data.path ?? '未知命途';
    if (!byPath.has(path)) byPath.set(path, []);
    byPath.get(path).push(file.name);
    continue;
  }
  const label = file.name.replace(/Pro$/, '');
  const command = '/星铁' + label + (item.enhanced ? '强化' : '') + '伤害';
  const groups = miaoRouteRules.profileDetail.exec(command)?.groups;
  const actor={id:item.baseId,name:item.name,level:80,cons:0,passiveLevel:10,talent:{a:6,e:10,q:10},
    memoSkill:6,memoTalent:6,musicianSkill:6,musicianTalent:6,elationLevel:10,alternateElationLevel:10,
    combat:{hp:6000,hpBase:2200,def:3000,defBase:1200,atk:2500,atkBase:1100,spd:145,spdBase:100,
      crit_rate:.5,crit_dmg:1.5,break_dmg:2.4,effect_hit:.9,heal_rate:.3,elation:.45}};
  const report=damage('sr',actor,item.enhanced?'强化':'');
  if(typeof report==='string'||!report.rows.length||report.rows.some(row=>!Number.isFinite(row.expected)||row.expected<=0)){
    invalid.push([id,command,typeof report==='string'?report:'无有效伤害']);
  }else{
    calculated++;
    rowCount+=report.rows.length;
  }
  if (data.weapon==='记忆') {
    for (const mode of ['忆灵','忆灵光锥']) {
      const cmd = '/星铁'+label+mode+'伤害';
      const route=miaoRouteRules.profileDetail.exec(cmd)?.groups;
      if (route?.character!==label || route.stance!==mode) invalid.push([id,cmd,'忆灵路由异常']);
    }
    const result=damage('sr',actor,'忆灵','',[],80,undefined,undefined,id===1409?50000:undefined);
    if (typeof result==='string'||!result.rows.some(row=>row.memoPet&&row.expected>0)) invalid.push([id,label,'缺少忆灵模拟']);
  }
  if (hasSoulScenario(item.baseId)) {
    const version = item.enhanced ? '强化' : '';
    const soulCommand = '/星铁' + label + version + '星魂伤害';
    const route = miaoRouteRules.profileDetail.exec(soulCommand)?.groups;
    // 对照可见按钮的解锁门槛，逐个验证下限到六魂。强化版单计，避免重复统计基础编号。
    const min = [8001,8002].includes(item.baseId) ? 4 : [1301,1224].includes(item.baseId) ? 6 : 1;
    if (route?.character !== label || route?.stance !== '星魂' || (route?.version ?? '') !== version) {
      invalid.push([id,soulCommand,'星魂入口或版本异常']);
    } else {
      for (let cons=min;cons<=6;cons++) {
        const result = damage('sr',{...actor,cons},version+'星魂');
        if (typeof result==='string' || !result.rows.length ||
            result.rows.some(x=>!Number.isFinite(x.expected)||x.expected<=0) ||
            result.totals.some(x=>!Number.isFinite(x.expected)||x.expected<0)) {
          invalid.push([id,soulCommand,cons,typeof result==='string'?result:'星魂伤害异常']);
        } else {
          if (data.weapon==='欢愉') {
            const expected = result.elation?.filter(row => id===1503 ? row.label.startsWith('队内欢愉 ') && row.label.endsWith('附伤倍率') : row.label.includes('笑点 · 单体期望'));
            if (expected?.length!==(id===1503?4:2) || expected.some(row=>!(Number(row.value.replace(/[,%]/g,''))>0)) ||
                (id===1513 && cons>=2 && !result.elation.some(row=>row.label.startsWith('50 热意')))) {
              invalid.push([id,soulCommand,cons,'欢愉技测算缺失或无效']);
            }
          }
          rankChecks++;
          if (cons===6) {
            if (item.enhanced) enhancedSoulChecks++;
            else soulChecks++;
          }
        }
      }
    }
  } else if (!item.enhanced) {
    const path=data.weapon??data.path??'未知命途';
    if(!pendingSoul.has(path))pendingSoul.set(path,[]);
    pendingSoul.get(path).push(label);
  }
  if (data.weapon === '丰饶' || item.spec.heals) {
    const version = item.enhanced ? '强化' : '';
    const soulCare = data.weapon === '丰饶'||[1409,1503].includes(item.baseId);
    const modes = soulCare ? ['', '光锥', '星魂', '星魂光锥'] : ['', '光锥'];
    for (const mode of modes) {
      const text = '/星铁' + label + version + mode + '治疗量';
      const route = miaoRouteRules.srHealing.exec(text)?.groups;
      if (route?.character !== label || (route.version ?? '') !== version ||
          (route.careSoul ?? '') + (route.careCone ?? '') !== mode || miaoRouteRules.profileDetail.test(text)) {
        invalid.push([id, text, '治疗路由异常']);
      }
    }
    healingPages++;
    for (let cons = 0; cons <= (soulCare ? 6 : 0); cons++) {
      if (item.baseId === 1301 && cons > 0 && cons < 6) continue;
      const healer = { ...actor, cons };
      const result = healing(healer, item.enhanced, undefined, cons);
      const skill = damage('sr', healer, version + (cons ? '星魂' : ''));
      if (!result?.heals.length || typeof skill === 'string' ||
          result.heals.length !== skill.heals.length ||
          result.heals.some((row, i) => !Number.isFinite(row.value) || row.value <= 0 ||
            (row.low !== undefined && (!Number.isFinite(row.low) || row.low < row.value)) ||
            row.value !== skill.heals[i].value || row.low !== skill.heals[i].low)) {
        invalid.push([id, file.name, cons, '治疗与伤害页数值不一致或无效']);
      } else {
        healingRanks++;
      }
    }
  }
  if (data.weapon === '同谐' || item.spec.aid || item.spec.sparkle || item.spec.yukong) {
    if (typeof report === 'string' || !(report.aid?.effects.length || report.support || report.yukong)) {
      invalid.push([id, file.name, '缺少辅助数据']);
    }
    aidPages++;
    const modes = ['', '光锥', '星魂', '星魂光锥'];
    if ([1303,8005,8006].includes(item.baseId)) modes.push('套装','星魂套装','套装光锥','星魂套装光锥');
    for (const mode of modes) {
      const aid = '/星铁' + label + (item.enhanced ? '强化' : '') + mode + '辅助';
      const route = miaoRouteRules.srSupport.exec(aid)?.groups;
      if (
        route?.character !== label ||
        (route?.stance ?? '') !== mode ||
        (item.enhanced && route?.version !== '强化') ||
        miaoRouteRules.profileDetail.test(aid)
      ) {
        invalid.push([id, file.name, aid]);
      }
    }
  }
  if (
    srTableName(label) !== srTableName(item.name) ||
    groups?.character !== label ||
    (item.enhanced && groups.version !== '强化') ||
    !item.spec.skills.length
  ) {
    invalid.push([id, file.name, command]);
  }
}
if (!seen.size) throw Error('没有读取到参考角色');
const stale = [...entries.keys()].filter(id => !seen.has(id));
console.log('参考角色数据', seen.size, '含 calc.js', reference, '已建表', seen.size - missing.length, '待建表', missing.length);
console.log('治疗形态',healingPages,'治疗与伤害页组合通过',healingRanks);
console.log('含辅助入口的形态', aidPages);
console.log('通过模拟面板计算',calculated,'技能行',rowCount);
console.log('基础编号星魂入口通过',soulChecks,'未开放',Array.from(pendingSoul.values()).flat().length);
console.log('强化版星魂入口通过',enhancedSoulChecks,'各版本与星魂组合通过',rankChecks);
if(process.argv.includes('--souls')) for(const [path,names]of pendingSoul) console.log('未开放星魂',path,names.length,names.join('、'));
for (const [path, names] of byPath) console.log('待补', path, names.length, names.join('、'));
if (missing.length || invalid.length || stale.length) {
  console.error('名称、入口或空表异常', invalid, '参考目录缺失编号', stale);
  process.exitCode = 1;
}
