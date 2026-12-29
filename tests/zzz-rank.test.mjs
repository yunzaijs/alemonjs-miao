import test from 'node:test';
import assert from 'node:assert/strict';
import { modes, modeOf, points, rankRoom } from '../lib/model/miao/zzzRank.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';
test('绝区零排名固定赛季，计分优先级按玩法区分', () => {
  const orders = {
    defense: [200, 5],
    assault: [3, 200],
    hard: [200],
    holo: [3, -145, 1],
    front: [200],
    curtain: [200],
    tower1: [8],
    tower2: [8, 2],
    tower3: [200, 8, 2],
    tower4: [200, 8, 2]
  };
  for (const [mode, [label]] of Object.entries(modes)) {
    for (const action of ['提交排名', '退出排名', '排名']) {
      const match = miaoRouteRules.zzzRank.exec('/绝区零' + label + action);
      assert.equal(modeOf(match[1]), mode);
      assert.equal(match[2], action);
    }
    const score = points({ mode, score: 200, rating: 'S+', stars: 3, elapsed: 145, flawless: 1, floor: 8, mvp: 2 });
    assert.deepEqual(score.values, orders[mode]);
    assert.equal(points({ mode }), undefined);
  }
  assert.equal(modeOf('危局绝境'), 'hard');
  assert.equal(modeOf('爬塔'), undefined);
  assert.ok(!miaoRouteRules.zzzRank.test('/绝区零爬塔S5排名'));
  assert.ok(!miaoRouteRules.zzzRank.test('/绝区零危局提交排名 100000001'));
});

test('群身份可从 QQ 目标或会话空间恢复，拒绝私聊', () => {
  assert.equal(rankRoom({ Target: { scope: 'group', targetId: 'g' } }), 'g');
  assert.equal(rankRoom({ SpaceId: 'GROUP:g' }), 'g');
  assert.equal(rankRoom({ IsPrivate: true, GuildId: 'g' }), undefined);
});
