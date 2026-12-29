import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { legacyConverter } from '../scripts/legacy-panel.mjs';
import { fromGsPanel } from '../scripts/convert-panel.mjs';
test('旧喵喵词条和属性编号转 GsPanel，按百分比回读基础属性，剔除非面板信息', async t => {
  const root = await mkdtemp(join(tmpdir(), 'miao-panel-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const write = async (name, data) => {
    const f = join(root, name + '.json');
    await mkdir(dirname(f), { recursive: true });
    await writeFile(f, JSON.stringify(data));
  };
  const meta = 'panel-plugin/resources/meta/';
  await write(meta + 'attr_map', { 10: 'hpPlus', 20: { key: 'cpct', value: 3.1 } });
  await write(meta + 'dataRelicMain', { hpPlus: { 5: [717] } });
  await write(meta + 'dataRelicSet', { 花: '试验套', 羽: '试验套', 试验套: 7, 7: ['攻击力百分比', 18] });
  await write(meta + 'WeaponID_To_IconName', {});
  const path = 'miao-plugin/resources/meta-gs/';
  await write(path + 'character/胡桃/data', {
    id: 10000046,
    name: '胡桃',
    star: 5,
    elem: 'pyro',
    weapon: 'polearm',
    talentCons: { e: 3, q: 5 },
    attr: { keys: ['hpBase', 'atkBase', 'defBase', 'cdmg'], details: { '80+': [900, 80, 30, 20], 90: [1100, 100, 40, 20] } }
  });
  await write(path + 'weapon/polearm/试验枪/data', {
    id: 13401,
    name: '试验枪',
    star: 4,
    attr: { atk: { 1: 40, 20: 135 }, bonusKey: 'mastery', bonusData: { 1: 20, 20: 58 } }
  });
  const a = {
    name: '胡桃',
    level: 85,
    promote: 6,
    cons: 3,
    talent: { a: 6, e: 9, q: 10 },
    weapon: { level: 1, name: '试验枪' },
    artis: {
      1: { name: '花', level: 0, mainId: 10, attrIds: [20, 20] },
      2: { name: '羽', level: 0, main: { key: 'atkPlus', value: 46 }, attrs: [{ key: 'cdmg', value: 7.8 }] }
    }
  };
  const input = { uid: '100000001', cookie: 'NOT_EXPORTED', avatars: { 10000046: a }, _profile: 1700000000000 };
  const convert = await legacyConverter(root);
  const output = await convert(input);
  assert.equal(output.next, 1700000000);
  const avatar = output.avatars[0];
  assert.equal(avatar.skills.e.level, 12);
  assert.equal(avatar.skills.e.originLvl, 9);
  assert.equal(avatar.baseProp.攻击力, 130);
  assert.equal(avatar.fightProp.攻击力, 199.4);
  assert.equal(avatar.fightProp.生命值, 1717);
  assert.equal(avatar.fightProp.暴击率, 11.2);
  assert.doesNotMatch(JSON.stringify(output), /NOT_EXPORTED|damage|relicCalc/);
  const p = fromGsPanel(output, input.uid).avatars[0];
  assert.equal(p.talent.e, 9);
  assert.equal(p.artifacts[0].subStats[0].value, '6.2%');
  assert.ok(Math.abs(p.combat.cpct - 0.112) < 1e-9);
  assert.throws(() => fromGsPanel({ avatars: [avatar, avatar] }, input.uid), /重复/);
  await assert.rejects(convert({ avatars: { 10000046: { ...a, name: '../胡桃' } } }), /路径/);
  const batch = join(root, 'in'),
    out = join(root, 'out');
  await write('in/100000001', output);
  await write('in/100000002', { uid: '100000003', ...output });
  const run = () => spawnSync(process.execPath, ['scripts/convert-panel.mjs', batch, out], { encoding: 'utf8' });
  assert.match(run().stderr, /不一致/);
  const data = await readFile(join(out, '100000001.json'), 'utf8');
  assert.equal(JSON.parse(data).avatars[0].stats[0].value, '1717');
  assert.match(run().stderr, /EEXIST/);
  assert.equal(await readFile(join(out, '100000001.json'), 'utf8'), data);
});
