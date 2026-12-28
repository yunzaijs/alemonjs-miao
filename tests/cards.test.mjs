import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { processHtmlPaths } from 'jsxp';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';
import router from '../lib/router.js';
import UidCard from '../lib/img/views/UidCard.js';
import { cardAvatars, challengeFloors } from '../lib/model/miao/cardData.js';

test('具体指令先于通用角色与卡池规则', () => {
  const routes = router.current[0].children;
  const expect = (text, key) => assert.equal(routes.find(r => r.regular.test(text))?.regular, rules[key], text);

  for (const prefix of ['原神', '星铁', '绝区零', '']) {
    expect('/' + prefix + '卡片', 'gameCard');
    expect('#' + prefix + '角色卡片', 'avatarCard');
    expect('/' + prefix + '日历', 'calendar');
  }
  expect('/喵喵安装素材', 'installMaterials');
  expect('/星铁上期混沌回忆', 'abyss');
  expect('/今日素材', 'todayMaterial');
  expect('/明日天赋', 'todayMaterial');
  expect('/胡桃天赋', 'charWiki');
  expect('/抽卡统计', 'gachaStat');
  expect('/角色池统计', 'gachaStat');
  expect('/星铁抽卡记录', 'gachaDetail');
  expect('/复刻统计', 'banner');
  expect('/开启排名', 'rankAdmin');
  expect('/胡桃排名', 'rankList');
});

test('JSXP 可以读到构建后的三款游戏封面和样式表', async () => {
  for (const game of ['gs', 'sr', 'zzz']) {
    const data = { game, uid: '100000001', stats: {}, avatars: [], exploration: [] };
    const html = await processHtmlPaths(renderToStaticMarkup(createElement(UidCard, { data })), 'local');
    assert.match(html, new RegExp('--scene:url\\(jsxp://[^)]+cover-' + game + '[^)]*webp\\)'));
    assert.match(html, /href="jsxp:\/\/[^"]+css"/);
  }
});

test('三款游戏的角色列表、稀有度、命座和头像字段', () => {
  assert.deepEqual(cardAvatars('gs'), []);
  assert.equal(cardAvatars('gs', { list: [{ id: 1, name: '测试', actived_constellation_num: 3 }] })[0].actived_constellation_num, 3);
  assert.equal(cardAvatars('sr', { avatar_list: [{ id: 2, name: '测试', rank: 4 }] })[0].actived_constellation_num, 4);
  const [agent] = cardAvatars('zzz', { avatar_list: [{ id: 3, name_mi18n: '代理人', rarity: 'S', role_square_url: 'portrait.png' }] });
  assert.deepEqual([agent.name, agent.rarity, agent.icon], ['代理人', 5, 'portrait.png']);
});

test('混沌回忆保留轮数和上下半，缺队伍时不构造占位角色', () => {
  const [floor] = challengeFloors([{ name: '第十二层', star_num: 3, round_num: 5, node_2: { avatars: [{ id: 1, name: '测试' }] } }]);
  assert.equal(floor.rounds, 5);
  assert.equal(floor.star, 3);
  assert.deepEqual(floor.levels[0].battles.map(b => b.index), [2]);
});

test('星铁行迹、星魂、素材和带游戏前缀的图鉴进入对应处理器', () => {
  const routes = router.current[0].children;
  for (const text of ['/星铁希儿行迹', '/星铁希儿星魂', '/星铁三月七素材']) {
    assert.equal(routes.find(r => r.regular.test(text))?.regular, rules.srGuide);
  }
  assert.equal(routes.find(r => r.regular.test('/天空之翼武器详情'))?.regular, rules.weaponWiki);
});

test('原神、星铁头像表中的角色都有可用图鉴资料', async () => {
  const { GS_FACE, SR_FACE } = await import('../lib/assets/character/index.js');
  const { loadGsCharacter } = await import('../lib/model/miao/gsData.js');
  const { loadSrCharacter } = await import('../lib/model/miao/srData.js');
  const { GS_CHARACTERS } = await import('../lib/model/miao/characters.js');
  for (const name of GS_FACE) {
    assert(loadGsCharacter(name), name);
    assert(Object.values(GS_CHARACTERS).some(c => c.name === name), name);
  }
  for (const name of SR_FACE) {
    assert(loadSrCharacter(name), name);
  }
  assert.equal(loadSrCharacter('三月七·巡猎').path, '巡猎');
  assert.equal(loadSrCharacter('星·存护').path, '存护');
});

test('公开统计识别 has_list，兼容旧结构并过滤无效使用率', async () => {
  const { normalizeRank } = await import('../lib/model/miao/lelaerApi.js');
  const items = [{ name: '胡桃', use_rate: '0', own_rate: 5 }, { name: '未统计', use_rate: '-' }];
  for (const key of ['has_list', 'data']) {
    const result = normalizeRank({ [key]: items, last_update: '2026-12-28' });
    assert.equal(result.data.length, 1);
    assert.equal(result.data[0].use_rate, 0);
    assert.match(result.update, /2026-12-28/);
  }
  assert.equal(normalizeRank({}), null);
});
