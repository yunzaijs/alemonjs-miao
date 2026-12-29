import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { levels, loadAgent, skillPage } from '../lib/model/miao/zzzSkill.js';
import { agentName } from '../lib/model/miao/zzzNames.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
const data = {
  id: 1191,
  name: '艾莲',
  skill: {
    basic: {
      description: [
        { name: '普攻', desc: '点按 <IconMap:Icon_Normal> <color=#ffffff>发动</color>' },
        {
          name: '普攻',
          param: [
            { name: '一段倍率', param: { a: { main: 4880, growth: 450, format: '%' } } },
            { name: '消耗', desc: '40点' }
          ]
        },
        { name: '潜能技能', desc: '提升', potential: [119100] }
      ]
    }
  },
  passive: {
    level: {
      one: { level: 1, name: ['核心'], desc: ['基础'] },
      two: { level: 7, name: ['核心'], desc: ['普通 F'], potential: [0] },
      three: { level: 7, name: ['核心'], desc: ['潜能 F'], potential: [119100] }
    }
  },
  talent: Object.fromEntries(Array.from({ length: 6 }, (_, i) => [i + 1, { level: i + 1, name: '影画', desc: '效果' + (i + 1) }]))
};
test('技能路由与别名，核心等级 A 到 F，不混淆两种安比', () => {
  const g = miaoRouteRules.zzzSkill.exec('/绝区零零号·安比潜能技能 12.10.9.8.7.A 第6页').groups;
  assert.equal(g.boost, '潜能');
  assert.equal(g.name, '零号·安比');
  assert.equal(g.page, '6');
  assert.deepEqual(levels(g.levels), [12, 10, 9, 8, 7, 1]);
  assert.deepEqual(levels('1 2 3 4 5 F'), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(levels(), [12, 12, 12, 12, 12, 6]);
  for (const input of ['13', '0', '1.2.3.4.5.7', 'A', '1.2.3.4.5.6.7']) assert.equal(levels(input), null);
  assert.equal(agentName('艾莲·乔'), '艾莲');
  assert.equal(agentName('星见雅'), '雅');
  assert.notEqual(agentName('白安比'), agentName('安比'));
});
test('等级成长、基础与潜能分离、两页六阶影画', () => {
  const base = skillPage(data, levels(), false, 1);
  assert.equal(base.items.length, 1);
  assert.equal(base.items[0].body, '点按 【普攻】 发动');
  assert.equal(base.items[0].rates[0].value, '98.3%');
  assert.equal(base.items[0].rates[1].value, '40点');
  assert.equal(skillPage(data, levels('1'), false, 1, true).items[0].rates[0].value, '48.8%');
  assert.equal(skillPage(data, levels(), false, 1, true).items.length, 2);
  assert.equal(skillPage(data, levels(), false, 6).items[0].body, '普通 F');
  assert.equal(skillPage(data, levels(), false, 6, true).items[0].body, '潜能 F');
  assert.equal(skillPage(data, levels('1.2.3.4.5.0'), false, 6).items[0].body, '基础');
  assert.deepEqual(
    skillPage(data, levels(), true, 2).items.map(x => x.body),
    ['效果4', '效果5', '效果6']
  );
});
test('只请求版本、索引与指定角色，按别名复用缓存', async t => {
  const orig = globalThis.fetch,
    old = process.env.MIAO_WIKI_DIR,
    dir = await mkdtemp(join(tmpdir(), 'miao-skill-'));
  process.env.MIAO_WIKI_DIR = dir;
  t.after(async () => {
    globalThis.fetch = orig;
    if (old) process.env.MIAO_WIKI_DIR = old;
    else delete process.env.MIAO_WIKI_DIR;
    await rm(dir, { recursive: true, force: true });
  });
  const paths = [];
  globalThis.fetch = async url => {
    const u = new URL(url);
    paths.push(u.pathname);
    assert.equal(u.hostname, 'static.nanoka.cc');
    if (u.pathname === '/manifest.json') return Response.json({ zzz: { latest: '3.4.0+123' } });
    if (u.pathname.endsWith('/character.json')) return Response.json({ 1191: { zh: '艾莲', code: 'Ellen' } });
    return Response.json(data);
  };
  assert.equal((await loadAgent('鲨鱼妹')).data.name, '艾莲');
  assert.equal((await loadAgent('Ellen')).data.id, 1191);
  assert.equal(await loadAgent('艾'), null);
  assert.deepEqual(paths, ['/manifest.json', '/zzz/3.4.0+123/character.json', '/zzz/3.4.0+123/zh/character/1191.json']);
});
