import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreArtifact, scoreCharacterArtifacts, getGrade } from '../lib/model/miao/artisMark.js';
import { calcRankValues } from '../lib/model/miao/profileRank.js';

const sub = (name, value) => ({ name, value });
const piece = (pos, subStats) => ({ name: '测试装备', pos, subStats });
test('加权词条与评级换算分离，双暴两种满权重词条等值', () => {
  for (const affix of [sub('暴击率', '3.9%'), sub('暴击伤害', '7.8%')]) {
    const s = scoreArtifact(piece(1, [affix]), '胡桃');
    assert.equal(s.mark, 1);
    assert.equal(s.grade.grade, 'B');
  }
  assert.deepEqual(
    [0, 0.5, 1, 2, 3, 4, 4.8, 5.4, 6.3].map(x => getGrade(x).grade),
    ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'ACE', 'MAX']
  );
});
test('胡桃装备总分和 Redis 提交值保持原有口径，评级取已装备部位均值', () => {
  const stats = [sub('暴击率', '7.8%'), sub('暴击伤害', '18.7%'), sub('元素精通', '40')];
  const avatar = { name: '胡桃', artifacts: Array.from({ length: 5 }, (_, i) => piece(i + 1, stats)) };
  for (const count of [1, 3, 5]) {
    const view = { ...avatar, artifacts: avatar.artifacts.slice(0, count) };
    const s = scoreCharacterArtifacts(view);
    assert.equal(s.totalMark, [0, 4.8, 0, 14.4, 0, 24][count]);
    assert.equal(calcRankValues(view).mark, s.totalMark);
    assert.equal(s.avgMark, 4.8);
    assert.equal(s.grade.grade, 'SSS');
  }
});
test('星铁六个部位同权相加，缺件与零分件分开计算', () => {
  const stats = [sub('暴击率', '8.2%'), sub('暴击伤害', '18.3%')];
  const avatar = { name: '希儿', artifacts: Array.from({ length: 6 }, (_, i) => piece(i + 1, stats)) };
  const score = scoreCharacterArtifacts(avatar);
  assert.deepEqual([score.totalMark, score.avgMark, score.grade.grade], [26.4, 4.4, 'SS']);
  assert.equal(calcRankValues(avatar).mark, 26.4);
  avatar.artifacts[0].subStats = [];
  assert.equal(scoreCharacterArtifacts(avatar).avgMark, 3.7);
  assert.equal(scoreCharacterArtifacts({ name: '希儿' }).avgMark, 0);
});

test('缺失和无效双暴数据不当作零，显式零保留', () => {
  const values = rate =>
    calcRankValues({
      name: '胡桃',
      stats: [
        { key: 'cpct', value: rate },
        { key: 'cdmg', value: '50%' }
      ]
    }).crit;
  assert.equal(values('0%'), 50);
  assert.equal(values('—'), undefined);
  assert.equal(values('9%错误'), undefined);
  assert.equal(calcRankValues({ name: '希儿' }).crit, undefined);
});
