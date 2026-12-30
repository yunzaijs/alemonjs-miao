import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
test('检查业务回复的图片、按钮与回退参数', () => {
  const root = new URL('../src/response/miao/', import.meta.url);
  let count = 0;
  for (const file of fs.readdirSync(root).filter(x => x.endsWith('.ts'))) {
    const src = ts.createSourceFile(file, fs.readFileSync(new URL(file, root), 'utf8'), ts.ScriptTarget.Latest, true);
    function visit(n) {
      if (ts.isCallExpression(n) && ['sendCard', 'libraryReply', 'sendRows'].includes(n.expression.getText(src))) {
        count++;
        const where = file + ':' + (src.getLineAndCharacterOfPosition(n.getStart()).line + 1);
        assert.ok(n.arguments.length >= 4, where);
        assert.ok(!["''", '""', 'undefined', 'null'].includes(n.arguments[3].getText(src)), where);
        assert.notEqual(n.arguments[2].getText(src), '[]', where);
      }
      ts.forEachChild(n, visit);
    }
    visit(src);
  }
  assert.ok(count > 100);
});

test('面板、装备翻页保留 UID，管理入口匹配明确操作', async () => {
  const { miaoRouteRules: r } = await import('../lib/constants/mihoyo.js');
  for (const [game, name, gear] of [
    ['原神', '胡桃', '圣遗物'],
    ['星铁', '希儿', '遗器']
  ]) {
    const base = '/' + game;
    assert.match(base + '面板 100000001 第2页', r.profileList);
    assert.match(base + gear + '列表 100000001 第2页', r.artifactList);
    assert.equal(r.panelCover.exec(base + '管理' + name + '面板图').groups.op, '管理');
    assert.match(base + '备份管理', r.profileBackup);
    assert.match(base + '确认恢复面板 012345abcdef', r.profileBackup);
    assert.doesNotMatch(base + '确认恢复面板', r.profileBackup);
  }
});
test('群排名未参与时隐藏撤回，参与后才显示更新和退出', async () => {
  const { standingActions } = await import('../lib/response/miao/libraryReply.js');
  for (const prefix of ['/原神宝箱', '/绝区零式舆']) {
    assert.deepEqual(
      standingActions(prefix, false).map(x => x[0]),
      ['刷新', '提交成绩']
    );
    assert.deepEqual(
      standingActions(prefix, true).map(x => x[0]),
      ['刷新', '更新成绩', '退出排名']
    );
  }
});
test('历史翻页保留私聊重载和 UID，删除与取消分别路由', async () => {
  const { miaoRouteRules: r } = await import('../lib/constants/mihoyo.js');
  const { reportPage } = await import('../lib/model/miao/report.js');
  for (const game of ['原神', '星铁']) {
    const base = '/喵喵重载' + game + '面板 100000001';
    const next = reportPage(base, Array(8).fill(0), 6).buttons[0][1];
    assert.deepEqual(r.reload.exec(next).slice(1), [game, '100000001']);
    assert.equal(reportPage(next, Array(8).fill(0), 6).buttons[0][1], base + ' 第1页');
    assert.match('/' + game + '取消备份操作 0123456789ab', r.profileBackup);
    for (const op of ['取消删除', '确认删除'])
      assert.equal(r.panelCover.exec('/' + game + op + (game === '原神' ? '胡桃' : '希儿') + '面板图1 0123456789abcdef').groups.op, op);
  }
});
