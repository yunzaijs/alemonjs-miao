import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTeams, matchTeams, laneTeams } from '../lib/model/miao/abyssTeams.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

const icon = g => 'https://upload-bbs.mihoyo.com/game_record/genshin/character_icon/UI_AvatarIcon_Player' + g + '.png';
const roles = [...[...'abcdefghijklmnop'].map(name => ({ name, avatar: name })), { name: '旅行者', avatar: 'other' }];
const team = (avatars, up, mid, down) => ({ role: avatars.map(avatar => ({ avatar })), up_use_num: up, mid_use_num: mid, down_use_num: down });
test('分路短榜与总榜去重，旅行者两个头像合并，拒绝假域名和不完整队伍', () => {
  const first = { ...team(['a', 'b', 'c', icon('Girl')], '8', '589', '0'), use: 597 };
  const same = team([icon('Boy'), 'c', 'b', 'a'], 9, 300, 1);
  const unknown = team(['a', 'b', 'd', icon('Girl').replace('mihoyo.com', 'example.org')], 100, 0, 0);
  const solo = team(['a'], 105, 0, 0);
  const collision = team(['a', 'b', icon('Girl'), icon('Boy')], 100, 0, 0);
  const invalid = { ...team([...'abcd'], 10, 0, 0), use: 9 };
  const list = parseTeams([[[first]], [same, unknown, solo, collision, invalid]], roles);
  assert.equal(list.length, 1);
  const [top] = laneTeams(list, 'mid', [{ name: '荧', level: 80 }]);
  assert.equal(top.count, 589);
  assert.equal(top.total, 597);
  assert.equal(top.ready, 1);
  assert.equal(top.members.at(-1).name, '旅行者');
  assert.equal(laneTeams(list, 'down').length, 0);
  assert.equal(parseTeams([[first]], [...roles, { name: '重复', avatar: 'a' }]).length, 0);
});
test('个人分路只使用该路练度，完整配队四组均无冲突', () => {
  const list = parseTeams([[team([...'abcd'], 20, 0, 0), team([...'efgh'], 19, 0, 0), team([...'ijkl'], 0, 0, 12), team([...'mnop'], 0, 0, 20)]], roles);
  const roster = roles.map(({ name }, i) => ({ name, level: 90, weapon: { level: 90 }, talents: i < 4 ? [1, 1, 1] : i < 8 ? [10, 10, 10] : undefined }));
  assert.equal(laneTeams(list, 'up')[0].count, 20);
  const [best] = laneTeams(list, 'up', roster);
  assert.equal(best.trained, true);
  assert.equal(best.count, 19);
  assert.equal(laneTeams(list, 'down', roster)[0].trained, false);
  const more = roles.slice(0, 16).map((r, i) => ({ members: [0, 1, 2, 3].map(j => ({ name: r.name + j })), up: 20 - i, mid: 16 - i, down: 30 - i }));
  for (const hard of [false, true]) {
    const plans = matchTeams(more, undefined, hard);
    assert.equal(plans.length, 4);
    for (const plan of plans) assert.equal(new Set([plan.top, plan.middle, plan.bottom].flatMap(t => t?.members.map(m => m.name) ?? [])).size, hard ? 12 : 8);
  }
});
test('分路命令不接管个人战绩，分页和刷新明确区分', () => {
  for (const cmd of ['/原神深渊上半配队', '/深渊下半配队 第2页', '/原神我的幽境第二路配队', '/原神刷新我的幽境危战第3路配队']) {
    assert.ok(rules.teamLane.test(cmd));
    assert.ok(!rules.abyssTeams.test(cmd));
  }
  for (const cmd of ['/原神幽境组队', '/原神幽境第四路配队', '/星铁深渊上半配队', '/深渊第三路配队']) assert.ok(!rules.teamLane.test(cmd));
});
