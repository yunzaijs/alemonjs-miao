import assert from 'node:assert/strict';
import test from 'node:test';
import { damage } from '../lib/model/miao/damage.js';
import { tables } from '../lib/model/miao/damageTables.js';
import { fetchProfile } from '../lib/model/miao/enka.js';
test('希儿同面板回归，基础加装备，按暴击率算期望', async t => {
  const attributes = [
    { field: 'atk', value: 1200 },
    { field: 'crit_rate', value: 0.05 },
    { field: 'crit_dmg', value: 0.5 }
  ];
  const additions = [
    { field: 'atk', value: 800 },
    { field: 'crit_rate', value: 0.45 },
    { field: 'crit_dmg', value: 0.5 },
    { field: 'quantum_dmg', value: 0.2 }
  ];
  const ch = { id: '1102', level: 80, name: '希儿', attributes, additions, skills: [{ level: 1 }, { level: 1 }, { level: 1 }] };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ player: {}, characters: [ch] }));
  const a = (await fetchProfile('100000001', 'sr')).avatars[0];
  assert.equal(a.stats.find(x => x.key === 'atk').value, '2000');
  assert.equal(a.stats.find(x => x.key === 'crit_rate').value, '50.0%');
  assert.equal(a.stats.find(x => x.key === 'crit_dmg').value, '100.0%');
  const report = damage('sr', a);
  assert.deepEqual(
    report.rows.map(x => [x.normal, x.critical, x.expected]),
    [
      [600, 1200, 900],
      [1320, 2640, 1980],
      [3060, 6120, 4590]
    ]
  );
  a.combat.crit_rate = 2;
  assert.equal(damage('sr', a).rows[0].expected, 1200);
});
test('原神选择真实元素增伤，物理分开计算，神里绫华按技能 ID 取等级', async t => {
  const sample = { propMap: { 4001: { val: '90' } }, fightPropMap: { 2001: 2000, 20: 0.5, 22: 1, 30: 0.1, 40: 0.2, 46: 0.8 } };
  const data = [
    { ...sample, avatarId: 10000046, skillLevelMap: { 10461: 1, 10462: 1, 10463: 1 } },
    { ...sample, avatarId: 10000002, skillLevelMap: { 10024: 9, 10018: 4, 10019: 6 } }
  ];
  t.mock.method(globalThis, 'fetch', async () => Response.json({ playerInfo: {}, avatarInfoList: data }));
  const [a, b] = (await fetchProfile('100000001', 'gs')).avatars;
  assert.deepEqual(b.talent, { a: 9, e: 4, q: 6 });
  const r = damage('gs', a);
  assert.equal(r.rows[0].normal, 464);
  assert.equal(r.rows[0].expected, 696);
  assert.equal(r.rows[2].bonus, 0.2);
  assert.equal(damage('gs', { ...a, id: 9999 }).includes('倍率'), true);
  assert.equal(typeof damage('gs', { ...a, combat: { atk: 1 } }), 'string');
});
test('已收录角色在相同装备属性下按每条倍率独立回归', () => {
  for (const [id, spec] of Object.entries(tables)) {
    const gs = spec.ids.length > 0;
    const a = {
      id: +id, musicianSkill:1,musicianTalent:1,
      level: gs ? 90 : 80,
      passiveLevel: 1,
      talent: { a: 1, e: 1, q: 1 },
      combat: { def: 3000, atk: 2000, hp: 4000, atkBase: 1000, cpct: 0.4, cdmg: 1.5, crit_rate: 0.4, crit_dmg: 1.5 }
    };
    const r = damage(gs ? 'gs' : 'sr', a);
    assert.equal(r.rows.length, spec.skills.filter(s=>!s.requiresSpark).length, id);
    for (const [i, x] of r.rows.entries()) {
      const skill = spec.skills[i];
      // 生命倍率与转魄按一级技能、4000 生命、1000 基础攻击独立验算。
      if (+id === 1201) {
        // 一级暗杠按基础攻击的 36% 加攻，强化普攻使用 4 层、每层 14% 增伤。
        const attack = i >= 2 ? 2360 : 2000;
        const boost = i >= 2 ? 1.56 : 1;
        assert.equal(x.expected, Math.round(attack * [1.2, 0.5, 1.2, 0.5][i] * boost * 0.5 * 1.6));
        continue;
      }
      if (+id===1401){
        assert.equal(x.expected,Math.round(2400*[.5,1.05,.7,4.76,2.68,2.28,1][i]*.5*1.6));continue;
      }
      if (+id===1405){
        assert.equal(x.expected,Math.round(1000*[.5,.35,1.75,.35,.8][i]*[1.18,1.38,1.38,2.18,1.18][i]*1.6));continue;
      }
      if (+id===1302){
        assert.equal(x.expected,Math.round(1000*[.5,.6,.96,1.68,5.1][i]*1.75));continue;
      }
      if (+id===1508){
        assert.equal(x.expected,Math.round(1000*[.5,.9,2.7,4.95,15.3,3,1,1.5][i]*1.1*(1+.4*1.85)));continue;
      }
      if (+id===1510){
        const gain=[1.1,1.6,1.6,2.1,2.1,1.1,1.1,1.1,1.1][i],cd=i<5?1.9:i<7?2.9:2.4;
        assert.equal(x.expected,Math.round(1000*[.5,1.72,1.16,3.81,1.26,1.72,1.16,3.81,1.26][i]*gain*1.1*(1+.4*cd)));continue;
      }
      if (+id===1317){
        assert.equal(x.expected,Math.round(1000*[.5,.6,1.8,1.2,.6][i]*1.6));continue;
      }
      if (+id===1512){
        assert.equal(x.expected,Math.round(i?2800*.75*1.74*1.08/1.68*1.6:800));continue;
      }
      if (+id===1014){
        assert.equal(x.expected,Math.round(2000*[.5,.75,1.5,1.85,.75,.375,1.03,.655,1.4,6.9][i]*1.3*.5*1.6));continue;
      }
      if (+id===1213){
        const hits=[[30,70],[33,33,34],[20,20,20,20,20],[0,0,0,50,50],[14.2,14.2,14.2,14.2,14.2,14.2,14.8],[0,0,0,25,25,25,25],[30,30,40],[30,30,40]][i];
        const sum=hits.reduce((v,n,j)=>v+n/100*(1+.05*j)*(1+.4*(1.5+.06*Math.max(j-2,0))),0);
        assert.equal(x.expected,Math.round(1000*[.5,1.3,1.9,.3,2.5,.9,1.8,.84][i]*sum));continue;
      }
      if (+id===1404){
        assert.equal(x.expected,Math.round(4000*[.25,.45,.25,2.1,1.26,.96,.6,1.44,.9][i]*.5*1.6));continue;
      }
      if (+id===1408){
        assert.equal(x.expected,Math.round((i>=3?2400:2000)*[.5,1.5,.6,1.25,.375,1.44,5.85,4.8][i]*.5*(1+.4*1.65)));continue;
      }
      if (+id===1509){
        assert.equal(x.expected,Math.round(2000*[.5,1.4,.7,2,7,2][i]/1.85*(i===3||i===4?1.2:1)*1.6));continue;
      }
      if (+id === 1106) {
        assert.equal(x.expected,Math.round(2000*[.5,1.05,.6][i]/1.7*1.6));
        continue;
      }
      if (+id === 1308) {
        assert.equal(x.expected,Math.round(2000*[.5,.8,.3,2.232,1.8][i]*.5*(i>=3?1.1:1)*1.6));
        continue;
      }
      if (+id === 1410) {
        assert.equal(x.expected,Math.round(2000*[.5,.7,1.2,.1,.1,.1,.1,.32][i]/1.85*1.1*(i<3?1.6:1)));
        continue;
      }
      if (+id === 1507) {
        assert.equal(x.expected,Math.round(4000*[.5,.36,.84,.84,2.1][i]/1.8*1.3*(1+.6*1.8)));
        continue;
      }
      if (+id === 1208) {
        assert.equal(x.expected,Math.round(4120*[.25,.6][i]*.5*(1+.46*1.5)));
        continue;
      }
      if (+id === 1009) {
        assert.equal(x.expected,Math.round(2350*[.5,.25,1.25][i]*.5*1.6));
        continue;
      }
      if (+id === 1215) {
        assert.equal(x.expected,Math.round(2000*[.5,1.2][i]*1.15*.5*1.6));
        continue;
      }
      if (+id === 1309) {
        assert.equal(x.expected,Math.round(i===0?1000*1.25*.5*1.62:2354*.72*1.25*.5*2.5));
        continue;
      }
      if ([8001,8002,8003,8004,1224].includes(+id)) {
        const base = +id===1224 ? [1000,2880,...[1,4.176,6,6.952,8].map(n=>800*n*1.4)]
          : +id<8003 ? [1100,1375,6600,3960,2376,1375] : [1000,1800,720,3250,3240];
        assert.equal(x.expected,Math.round(base[i]*0.5*1.6),id);
        continue;
      }
      if (+id === 1214 && i === 6) {
        // 一级终结技削韧增伤上限 36%，无摧锋轴承，按未击破目标计算。
        assert.equal(x.expected, Math.round(3000 * 1.36 * 0.9 * 0.5 * 1.6));
        continue;
      }
      if(+id===1225){
        assert.equal(x.expected,Math.round([1000,500,2000][i]/1.92*1.6));
        continue;
      }
      if(+id===1315||+id===1303){
        const base=+id===1315?[2200,4800][i]:1000;
        assert.equal(x.expected,Math.round(base*0.5*1.15*1.6));
        continue;
      }
      const pursuit = {
        1015: [[1000,3600,12000,5760,7920,2000], 0.5],
        1406: [[1000,2000,1600,1000,400,1500], 0.5],
        1321: [[1000,1600,3600,300,1500], 1/1.92],
        1504: [[1000,2000,4000,1000,2000,4000], 1/1.8],
        1403: [[600,600,300,360], 0.5*1.12*1.15]
      }[id];
      if(pursuit){
        assert.equal(x.expected,Math.round(pursuit[0][i]*pursuit[1]*1.6),id);
        continue;
      }
      if(+id===1511){
        const ratio=[0.25,0.25,3][i];
        assert.equal(x.expected,Math.round(7535.11*ratio*(1+100/260)*0.5*1.6));
        continue;
      }
      if(+id===1503){
        assert.equal(x.expected,1080);
        continue;
      }
      if (+id === 1304) {
        const hit = [1500, 4860, 375, 2625][i];
        assert.equal(x.expected, Math.round(hit * 0.5 * (1 + 0.4 * (i === 1 ? 1.59 : 1.5))));
        continue;
      }
      if (+id === 1205) {
        const hits = [1000, 2400, 2640, 2880, 5040];
        assert.equal(x.expected, Math.round(hits[i] * (i ? 1.12 : 1) * 0.5 * 1.6));
        continue;
      }
      if (+id === 1212 && i >= 3) {
        assert.equal(x.expected, Math.round(((2900 * skill.rates[0]) / 100) * 0.5 * 2.2));
        continue;
      }
      if ([1110,1407,1409,1413,1415].includes(+id)) {
        assert.equal(x.expected,800);
        continue;
      }
      if (+id === 1217) {
        assert.equal(x.expected, 800);
        continue;
      }
      if (+id === 10000060) {
        // 夜兰按生命 4000、同级防御 0.5、抗性 0.9 和期望暴击系数 1.6 计算。
        assert.equal(x.expected, Math.round(4000 * [0.2261, 0.0731, 0.1461][i] * 0.5 * 0.9 * 1.6));
        continue;
      }
      // 七层及以上奥迹自然结算无视 20% 防御。按双方 80 级独立核算。
      const factor = gs ? 9 : +id === 1307 && skill.layers >= 7 ? (20 * 100) / 180 : 10;
      // 独立使用一级技能表数值，避免与生成器共享状态增益的实现。
      const topaz = +id === 1112 && i >= 3;
      const extraRate = topaz ? 75 : +id === 1314 && i === 3 ? 40 : 0;
      const bonus = +id === 1112 && i > 0 ? 1.25 : +id === 1220 && i === 3 ? 1.3 : 1;
      const cd = 1.5 + (topaz ? 0.125 : +id === 1221 && i >= 3 ? 0.6 : 0);
      const expected = (skill.rates[0] + extraRate) * (skill.detonate?.rates[0] ?? 1) * factor * bonus * (skill.dot ? 1 : 1 + 0.4 * cd);
      assert.ok(Math.abs(expected - x.expected) <= 0.501, id);
    }
  }
});
test('胡桃开E按基础攻击力封顶，低血仅追加护摩低血项与已解锁被动', () => {
  const a = {
    id: 10000046,
    level: 90,
    promoted: true,
    combat: { atk: 1500, hp: 30000, atkBase: 700, cpct: 0.5, cdmg: 1, pyroDmg: 0.466 },
    talent: { a: 9, e: 10, q: 9 },
    weapon: { name: '护摩之杖', affix: 1 }
  };
  const e = damage('gs', a, '开E'),
    low = damage('gs', a, '低血');
  assert.equal(e.atk, 3378);
  assert.equal(low.atk, 3678);
  assert.ok(Math.abs(low.rows[0].bonus - 0.796) < 1e-9);
  assert.equal(low.rows.filter(x => x.slot === 'q').length, 1);
  assert.ok(low.rows.at(-1).title.includes('低血量'));
  assert.equal(e.rows.at(-1).title, '技能伤害');
  assert.equal(damage('gs', a).atk, 1500);
  a.combat.hp = 80000;
  a.promoted = false;
  assert.equal(damage('gs', a, '开E').atk, 4300);
  assert.equal(damage('gs', a, '低血').rows[0].bonus, 0.466);
  assert.equal(typeof damage('gs', a, '再现'), 'string');
});
test('再现区分加速前后，光锥层数限制为0至6，终结技只增加暴伤', () => {
  const a = {
    id: 1102,
    level: 80,
    combat: { atk: 2000, crit_rate: 0.5, crit_dmg: 1, spd: 138, spdBase: 115 },
    talent: { a: 1, e: 1, q: 1 },
    passiveLevel: 10,
    quantumTrace: true,
    weapon: { name: '于夜色中', affix: 1 }
  };
  const base = damage('sr', a, '再现'),
    fast = damage('sr', a, '再现加速');
  assert.equal(base.resist, -0.2);
  assert.ok(Math.abs(base.rows[0].bonus - 0.98) < 1e-8);
  assert.ok(Math.abs(fast.rows[0].bonus - 1.16) < 1e-8);
  assert.equal(fast.rows[2].bonus, 0.8);
  assert.equal(fast.rows[2].critical, Math.round(2000 * 2.55 * 1.8 * 0.5 * 1.2 * 2.72));
  a.combat.spd = 98;
  a.quantumTrace = false;
  assert.equal(damage('sr', a, '再现').rows[0].bonus, 0.8);
  assert.equal(damage('sr', a, '再现').resist, 0);
  delete a.passiveLevel;
  assert.equal(typeof damage('sr', a, '再现'), 'string');
});
test('增幅反应按实际伤害元素和精通计算，保留同状态未反应期望', () => {
  const a = {
    id: 10000046,
    level: 90,
    promoted: true,
    combat: { atk: 1500, hp: 30000, atkBase: 700, cpct: 0.5, cdmg: 1, pyroDmg: 0.466, mastery: 200 },
    talent: { a: 9, e: 10, q: 9 }
  };
  const ordinary = damage('gs', a, '低血');
  const vapor = damage('gs', a, '低血蒸发');
  assert.equal(vapor.atk, ordinary.atk);
  assert.equal(vapor.multiplier, 1.5 * (1 + ((25 / 9) * 200) / 1600));
  assert.deepEqual(
    vapor.rows.map(x => x.baseline),
    ordinary.rows.map(x => x.expected)
  );
  assert.ok(vapor.rows.every(x => Math.abs(x.expected - x.baseline * vapor.multiplier) < 2));
  assert.equal(damage('gs', a, '融化').multiplier, 2 * (1 + ((25 / 9) * 200) / 1600));
  const cryo = { ...a, id: 10000002, combat: { ...a.combat, mastery: 0 } };
  const melt = damage('gs', cryo, '融化');
  assert.equal(melt.multiplier, 1.5);
  assert.equal(melt.atk, 1500);
  assert.ok(melt.rows.length > 0 && melt.rows.every(x => x.slot !== 'a'));
  assert.match(damage('gs', cryo, '蒸发'), /不支持/);
  delete a.combat.mastery;
  assert.match(damage('gs', a, '蒸发'), /精通/);
  assert.ok(damage('gs', a, '低血').rows.length);
});
test('真实装备字段识别魔女四件与匣里灭辰，检查精炼、附着和重复部位', async t => {
  const sample = {
    avatarId: 10000046,
    propMap: { 4001: { val: '90' } },
    skillLevelMap: { 10461: 10, 10462: 10, 10463: 9 },
    fightPropMap: { 2000: 30000, 4: 700, 2001: 1500, 20: 0.5, 22: 1, 28: 200, 40: 0.616 },
    equipList: [
      { itemId: 13401, flat: { itemType: 'ITEM_WEAPON', rankLevel: 4 }, weapon: { level: 90, affixMap: { 1: 4 } } },
      ...['BRACER', 'NECKLACE', 'SHOES', 'RING'].map(slot => ({
        reliquary: { level: 21 },
        flat: { itemType: 'ITEM_RELIQUARY', rankLevel: 5, reliquaryMainstat: { mainPropId: 'FIGHT_PROP_HP', statValue: 4780 }, equipType: 'EQUIP_' + slot, setNameTextMapHash: 1524173875 }
      }))
    ]
  };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ playerInfo: {}, avatarInfoList: [sample] }));
  const [a] = (await fetchProfile('100000002', 'gs')).avatars;
  const vapor = damage('gs', a, '蒸发'),
    melt = damage('gs', a, '融化');
  assert.equal(a.weapon.name, '匣里灭辰');
  assert.equal(vapor.multiplier, 1.5 * (1 + ((25 / 9) * 200) / 1600 + 0.15));
  assert.ok(Math.abs(vapor.rows[0].bonus - (0.616 + 0.075 + 0.36)) < 1e-8);
  assert.equal(melt.rows[0].bonus, 0.616 + 0.075);
  assert.equal(damage('gs', a, '开E').rows[0].bonus, 0.616 + 0.075);
  assert.equal(damage('gs', a).rows[2].bonus, 0.616);
  a.artifacts[3].pos = 1;
  a.weapon.affix = 1;
  const broken = damage('gs', a, '蒸发');
  assert.equal(broken.multiplier, 1.5 * (1 + ((25 / 9) * 200) / 1600));
  assert.equal(broken.rows[0].bonus, 0.616 + 0.2);
});
