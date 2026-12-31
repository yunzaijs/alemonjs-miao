import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { processHtmlPaths } from 'jsxp';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';
import router from '../lib/router.js';
import AvatarCard from '../lib/img/views/AvatarCard.js';
import { cardAvatars } from '../lib/model/miao/cardData.js';

test('具体指令先于通用角色与卡池规则', () => {
  const routes = router.current[0].children;
  const expect = (text, key) => assert.equal(routes.find(r => r.regular.test(text))?.regular, rules[key], text);

  for (const cmd of [
    '/原神日历',
    '/星铁日历',
    '/绝区零活动日历',
    '/原神角色卡片',
    '/原神卡片',
    '/原神武器',
    '/原神练度',
    '/原神幽境',
    '/原神剧诗',
    '/原神深渊',
    '/星铁上期混沌回忆',
    '/喵喵今日素材',
    '/原神周三素材',
    '/喵喵日历'
  ])
    assert.equal(
      routes.some(r => r.regular.test(cmd)),
      false,
      cmd
    );
  expect('/喵喵安装素材', 'installMaterials');
  expect('/原神面板', 'profileList');
  expect('/星铁面板', 'profileList');
  expect('/胡桃圣遗物', 'profileDetail');
  expect('/希儿遗器', 'profileDetail');
  expect('/喵喵老婆', 'avatarWife');
  for (const command of ['/喵喵上传胡桃面板图', '/喵喵删除胡桃面板图1', '/喵喵更新', '/喵喵api', '/胡桃攻略8', '/喵喵老婆设置胡桃'])
    assert(!routes.some(r => r.regular.test(command)), command);
  expect('/胡桃攻略','gsRoleGuide');
  expect('/原神更新心海攻略4 第2页','gsRoleGuide');
  expect('/胡桃天赋', 'charWiki');
  expect('/喵喵抽卡统计', 'gachaStat');
  expect('/喵喵角色池统计', 'gachaStat');
  expect('/星铁抽卡记录', 'gachaDetail');
  expect('/喵喵复刻统计', 'banner');
  expect('/喵喵排名开启', 'rankAdmin');
  expect('/胡桃排名', 'rankList');
});

test('JSXP 可以读到构建后的三款游戏封面和样式表', async () => {
  for (const game of ['gs', 'sr', 'zzz']) {
    const data = { game, uid: '100000001', title: '戳一戳', avatar: { name: '示例', rarity: 5, level: 80 } };
    const html = await processHtmlPaths(renderToStaticMarkup(createElement(AvatarCard, { data })), 'local');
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

test('星铁行迹、星魂、素材和带游戏前缀的图鉴进入对应处理器', () => {
  const routes = router.current[0].children;
  for (const text of ['/星铁希儿行迹', '/星铁希儿星魂', '/星铁三月七素材']) {
    assert.equal(routes.find(r => r.regular.test(text))?.regular, rules.srGuide);
  }
  assert.equal(routes.find(r => r.regular.test('/喵喵天空之翼武器详情'))?.regular, rules.weaponWiki);
});

test('原神、星铁头像表中的角色都有可用图鉴资料', async () => {
  const { GS_FACE, SR_FACE } = await import('../lib/assets/character/index.js');
  const { loadGsCharacter } = await import('../lib/model/miao/gsData.js');
  const { loadSrCharacter } = await import('../lib/model/miao/srData.js');
  const { GS_CHARACTERS } = await import('../lib/model/miao/characters.js');
  for (const name of GS_FACE) {
    assert(loadGsCharacter(name), name);
    assert(
      Object.values(GS_CHARACTERS).some(c => c.name === name),
      name
    );
  }
  for (const name of SR_FACE) {
    assert(loadSrCharacter(name), name);
  }
  assert.equal(loadSrCharacter('三月七·巡猎').path, '巡猎');
  assert.equal(loadSrCharacter('星·存护').path, '存护');
});

test('公开统计识别 has_list，兼容旧结构并过滤无效使用率', async () => {
  const { normalizeRank } = await import('../lib/model/miao/lelaerApi.js');
  const items = [
    { name: '胡桃', use_rate: '0', own_rate: 5 },
    { name: '未统计', use_rate: '-' }
  ];
  for (const key of ['has_list', 'data']) {
    const result = normalizeRank({ [key]: items, last_update: '2026-12-28' });
    assert.equal(result.data.length, 1);
    assert.equal(result.data[0].use_rate, 0);
    assert.match(result.update, /2026-12-28/);
  }
  assert.equal(normalizeRank({}), null);
});

test('不拦截通用词、旧管理口令和普通聊天', () => {
  const routes = router.current[0].children;
  for (const prefix of ['/']) {
    for (const name of [
      '开启排名',
      '关闭排名',
      '重置排名',
      '清空排行',
      '原神开启排名',
      '星铁关闭排行',
      '喵喵开启排名',
      '排名开启',
      '上传胡桃面板图',
      '删除胡桃面板图1',
      '日历',
      '面板',
      '更新面板',
      '卡片',
      '抽卡统计',
      '老婆',
      '老公',
      '武器',
      '深渊',
      '今日素材',
      '统计',
      '活动统计',
      '订单详情',
      '资料图鉴',
      '谁在哪里',
      '游戏攻略',
      '积分排名',
      '群最强玩家',
      '我的资料',
      '今日天气',
      '老婆今天吃什么'
    ]) {
      assert(!routes.some(r => r.regular.test(prefix + name)), prefix + name);
    }
    for (const action of ['开启', '关闭', '重置']) {
      const cmd = prefix + '喵喵排名' + action;
      assert.deepEqual(
        routes.filter(r => r.regular.test(cmd)).map(r => r.regular),
        [rules.rankAdmin]
      );
      assert.equal(rules.rankAdmin.exec(cmd)[1], action);
    }
  }
  for (const text of ['胡桃面板', '查看详情', '伤害', '请打开面板', '//胡桃面板', '喵喵排名重置', '/喵喵排名重置一下']) {
    assert(!routes.some(r => r.regular.test(text)), text);
  }
});

test('角色名和简称可直接触发，游戏前缀不计入角色名', () => {
  for (const [cmd, rule, name] of [
    ['/胡桃双爆排名', rules.rankList, '胡桃'],
    ['/群最强胡桃', rules.groupTop, '胡桃'],
    ['/星铁希儿面板', rules.profileDetail, '希儿'],
    ['/喵喵胡桃面板', rules.profileDetail, '胡桃'],
    ['/万叶天赋', rules.charWiki, '万叶'],
    ['/星铁三月七·巡猎行迹', rules.srGuide, '三月七·巡猎'],
    ['/希儿星魂', rules.srGuide, '希儿'],
    ['/胡桃复刻统计', rules.banner, '胡桃']
  ])
    assert.equal(rule.exec(cmd)?.groups.character, name, cmd);
  assert.equal(rules.genShenMap.exec('/原神刷新甜甜花在哪里')?.groups.resource, '甜甜花');
});

test('帮助和版本卡片中的指令都能唯一匹配路由', async () => {
  const { default: Help } = await import('../lib/img/views/MiaoHelp.js');
  const { default: Version } = await import('../lib/img/views/VersionCard.js');
  for (const view of [Help, Version]) {
    const html = renderToStaticMarkup(createElement(view, { data: { name: '喵喵', version: '1.0', author: '', description: '' } }));
    const text = html.replace(/<[^>]*>/g, ' ');
    const commands = text.match(/[/#][\p{Script=Han}\d·]+/gu);
    assert(commands.length > 8);
    for (const cmd of commands) assert.equal(router.current[0].children.filter(r => r.regular.test(cmd)).length, 1, cmd);
  }
});

test('分类手册覆盖完整帮助，实际示例和快捷按钮均可用', async () => {
  const { default: Help, guideContent } = await import('../lib/img/views/MiaoHelp.js');
  const panel = renderToStaticMarkup(createElement(Help, { topic: '面板' }));
  assert.match(panel, /white-space:nowrap">\/星铁面板变化<\/span>/);
  const { planetGuide } = await import('../lib/img/views/PlanetReport.js');
  const categories = ['面板', '资料', '社区', '管理'];
  const full = guideContent('完整').groups;
  assert.deepEqual(
    categories
      .flatMap(k => guideContent(k).groups)
      .map(g => g.group)
      .sort(),
    full.map(g => g.group).sort()
  );
  const route = cmd => assert.equal(router.current[0].children.filter(r => r.regular.test(cmd)).length, 1, cmd);
  for (const key of ['', ...categories, '完整']) {
    route('/喵喵' + key + '帮助');
    const page = guideContent(key);
    assert.ok(page.groups.length > 0);
    if (key === '面板') {
      assert.match(page.meta, /米游社帮助/);
      assert.ok(page.buttons.flat().some(([, cmd]) => cmd === '/米游社帮助'));
    }
    for (const g of page.groups) for (const item of g.list) if (item.title.startsWith('/')) route(item.title);
    for (const row of page.buttons) {
      assert.ok(row.length >= 1 && row.length <= 5);
      for (const [, cmd] of row) {
        assert.doesNotMatch(cmd, /排名重置|提交排名|强化圣遗物|成就标记|安装素材/);
        if (cmd === '/米哈游帮助' || cmd === '/米游社帮助') {
          assert.equal(router.current[0].children.some(r => r.regular.test(cmd)), false, cmd);
        } else route(cmd);
      }
    }
  }
  for (const group of planetGuide) for (const [cmd] of group.items) route(cmd);
});

test('角色对比、猜角色和副本卡按原顺序显示图片，缺图保留对应文字', async () => {
  const { default: Library } = await import('../lib/img/views/LibraryCard.js');
  const { default: Quiz } = await import('../lib/img/views/QuizCard.js');
  const { default: Domain } = await import('../lib/img/views/DomainCard.js');
  const { libraryQuery } = await import('../lib/model/miao/library.js');
  const { domainList } = await import('../lib/model/miao/domains.js');
  const faces = ['first.webp',undefined,'third.webp'];
  const compare = libraryQuery('/星铁角色对比 希儿 景元');
  const render = (component, props) => renderToStaticMarkup(createElement(component, props));
  const html = render(Library, { data: compare, faces });
  assert.match(html, /<img src="first.webp"[^>]*>.*希儿.*景元/s);
  assert.doesNotMatch(html,/third.webp/);
  const quiz = render(Quiz, { data:{ game:'gs', status:'出题', mode:'猜角色', clue:'天赋', seconds:180, options:['胡桃','香菱','甘雨','刻晴'] },faces });
  assert.match(quiz, /<img src="first.webp"[^>]*>.*胡桃.*香菱.*<img src="third.webp"[^>]*>.*甘雨.*刻晴/s);
  const data = domainList('第4页');
  const icons = { '肇史之遗': 'set.webp' };
  const domain = render(Domain,{ data, icons });
  assert.match(domain,/遥天奉翠华引.*<img src="set.webp"[^>]*>.*肇史之遗/s);
  assert.doesNotMatch(domain,/仲夏庭园/);
  assert.match(render(Domain,{data}),/影蚀的遗伤.*遥天奉翠华引.*肇史之遗/s);
});

test('历史面板标签优先于本地重算，新鲜缓存仍显示本地重算', async () => {
  const { default: ProfileListCard } = await import('../lib/img/views/ProfileListCard.js');
  for (const game of ['gs', 'sr']) {
    const data = { game, uid: '100000001', avatars: [], reload: true, updateTime: '12:00' };
    const render = stale => renderToStaticMarkup(createElement(ProfileListCard, { data: { ...data, stale } }));
    assert.match(render(true), /历史面板/);
    assert.doesNotMatch(render(true), /本地重算/);
    assert.match(render(false), /本地重算/);
  }
});

test('只接受半角斜杠开头的喵喵帮助指令', () => {
  const matches = text => router.current[0].children.some(route => route.regular?.test(text));
  assert.ok(matches('/喵喵帮助'));
  for (const prefix of ['#', '＃', '!', '！', '／', '+', '*', '¥', '￥', '']) assert.equal(matches(prefix + '喵喵帮助'), false, prefix);
});
