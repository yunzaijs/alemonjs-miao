import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guideRequest, characterGuide } from '../lib/model/miao/characterGuide.js';
import { loadSrCharacter } from '../lib/model/miao/srData.js';
import { profiles } from '../lib/model/miao/intel.js';
import { miaoRouteRules as rules, isStarRailCharacterQuery } from '../lib/constants/mihoyo.js';
const names = ['绯英', '真珠', '星神★阿哈', '银狼LV.999', '砂金•戏浪', '穹·欢愉', '星·欢愉', '知更鸟•晴歌'];

test('八名角色离线资料、晋阶和星魂可查，按钮与武器查询使用同一组角色名称', async () => {
  for (const name of names) {
    assert.ok(isStarRailCharacterQuery('/' + name + '伤害'));
    assert.ok(rules.srWeaponDetail.test('/星铁' + name + '武器'));
    const a = await characterGuide(guideRequest('/星铁' + name + '图鉴'));
    const d = a.srData;
    assert.equal(d.name, name);
    assert.equal(d.eidolons.length, 6);
    assert.ok(d.skills.length >= 9);
    assert.ok(d.skills.some(x => x.type_text === '额外能力'));
    assert.doesNotMatch(JSON.stringify(d), /[$#]\d|\{NICKNAME\}|\?{3}/);
    assert.ok(d.materials.some(m => m.name === '信用点' && m.num > 0));
    for (const tab of ['行迹', '素材', '星魂']) assert.equal(guideRequest('/星铁' + name + tab).name, name);
  }
  assert.equal(guideRequest('/星铁砂金·戏浪行迹').name, '砂金•戏浪');
  assert.equal(guideRequest('/星铁知更鸟·晴歌图鉴').name, '知更鸟•晴歌');
  assert.equal(guideRequest('/星铁银狼LV999星魂').name, '银狼LV.999');
  assert.equal(guideRequest('/星铁银狼LVX999星魂'), null);
});
test('欢愉形态保留各自身份，题库共用一个答案', () => {
  assert.equal(profiles('sr').filter(x => x.name.includes('欢愉')).length, 1);
  for (const [name, id] of [
    ['穹·欢愉', '8009'],
    ['星·欢愉', '8010']
  ]) {
    const d = loadSrCharacter(name);
    assert.equal(d.id, id);
    assert.match(d.skills.find(x => x.name === '快哉快哉').simple_desc, /10%.*60%/);
  }
});
test('固定值与比例分开换算，愿力、隐藏分和新晋阶材料可读', () => {
  const wolf = loadSrCharacter('银狼LV999'),
    aha = loadSrCharacter('星神★阿哈');
  assert.equal(wolf.baseAttr[0].name, '隐藏分');
  assert.equal(aha.baseAttr[0].name, '愿力');
  assert.match(wolf.skills.find(x => x.type_text === '天赋').simple_desc, /0\.5%/);
  assert.match(wolf.skills.find(x => x.name === '殿堂级操作回放').simple_desc, /15点/);
  assert.equal(aha.eidolons[1].effect.split('开拓者 · 欢愉万相★').length, 2);
  for (const d of [aha, loadSrCharacter('砂金·戏浪')]) assert.equal(d.materials.find(m => m.name === '嗤笑丑面').num, 65);
});
