import { mkdir, readdir, lstat, writeFile } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { jsonFile, legacyConverter, localArt } from './legacy-panel.mjs';
import { ARTIFACT_PROP_NAME, extractStats } from '../lib/model/miao/enka.js';
import { FIGHT_PROP_MAP } from '../lib/model/miao/characters.js';

function num(v) {
  if ((typeof v !== 'string' && typeof v !== 'number') || String(v).trim() === '' || !Number.isFinite(Number(v))) throw Error('数值格式错误');
  return Number(v);
}
function field(x) {
  const name = String(x.prop)
    .replace('百分比', '')
    .replace(/^充能效率$/, '元素充能效率');
  const pct = String(x.value).endsWith('%') || x.prop.endsWith('百分比');
  const value = num(String(x.value).replace(/%$/, '')) + (pct ? '%' : '');
  const key = Object.keys(ARTIFACT_PROP_NAME).find(
    k => ARTIFACT_PROP_NAME[k] === name && (!['生命值', '防御力', '攻击力'].includes(name) || k.endsWith('_PERCENT') === pct)
  );
  if (!key) throw Error('圣遗物属性无法识别 ' + name);
  return { name, key, value };
}
export function fromGsPanel(raw, uid) {
  if (!Array.isArray(raw.avatars) || !raw.avatars.length || raw.avatars.length > 300) throw Error('需要 GsPanel 原神角色数组');
  const ids = new Set();
  const avatars = raw.avatars.map(a => {
    const id = num(a.id);
    if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id) || typeof a.name !== 'string' || !a.name || !a.fightProp) throw Error('角色信息缺失或重复');
    ids.add(id);
    const combat = {},
      values = {};
    for (const [k, prop] of Object.entries(FIGHT_PROP_MAP)) {
      const base = prop.key.endsWith('Base');
      const name = prop.name.replace('基础', '').replace('生命值上限', '生命值');
      const source = base ? a.baseProp : a.fightProp;
      const value = source?.[name] ?? source?.[prop.name];
      if (value === undefined) continue;
      combat[prop.key] = values[k] = num(value) / (prop.isPercent ? 100 : 1);
    }
    if (!Object.keys(combat).length) throw Error('没有可转换的战斗属性');
    const talent = {};
    for (const slot of ['a', 'e', 'q']) {
      const skill = a.skills?.[slot];
      if (skill) talent[slot] = num(skill.originLvl ?? skill.level);
    }
    const slots = new Set();
    const artifacts = (a.relics ?? []).map(r => {
      const pos = num(r.pos);
      if (!Number.isInteger(pos) || pos < 1 || pos > 5 || slots.has(pos)) throw Error('圣遗物部位异常');
      slots.add(pos);
      const main = field(r.main);
      return {
        pos,
        name: String(r.name ?? ''),
        setName: String(r.setName ?? ''),
        icon: '',
        rarity: num(r.rarity),
        level: num(r.level),
        mainKey: main.key,
        mainName: main.name,
        mainValue: main.value,
        subStats: (r.sub ?? []).map(field)
      };
    });
    return {
      id,
      name: a.name,
      abbr: a.name,
      level: num(a.level),
      rarity: num(a.rarity),
      element: String(a.element ?? ''),
      cons: num(a.cons ?? 0),
      fetter: num(a.fetter ?? 0),
      icon: '',
      sideIcon: '',
      combat,
      stats: extractStats(values),
      talent: Object.keys(talent).length === 3 ? talent : undefined,
      artifacts,
      weapon: a.weapon
        ? { name: String(a.weapon.name), level: num(a.weapon.level), rarity: num(a.weapon.rarity), affix: num(a.weapon.affix), icon: '' }
        : undefined
    };
  });
  const stamp = num(raw.next ?? 0);
  return {
    uid,
    nickname: '',
    signature: '',
    level: 0,
    avatars,
    updateTime: stamp ? new Date(stamp * 1000).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }) : ''
  };
}
async function run() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { plugins: { type: 'string' }, cards: { type: 'boolean' }, to: { type: 'string', default: 'miao' } }
  });
  if (positionals.length !== 2 || !['miao', 'gspanel'].includes(values.to))
    throw Error('用法 yarn panel:convert 输入文件或目录 新输出目录 [--plugins 参考插件目录] [--to miao|gspanel] [--cards]');
  const [input, out] = positionals.map(x => resolve(x));
  if ((await lstat(input)).isSymbolicLink()) throw Error('输入需要普通文件或目录');
  const files = (await lstat(input)).isDirectory()
    ? (await readdir(input))
        .filter(x => /^\d{9,10}\.json$/.test(x))
        .sort()
        .map(x => join(input, x))
    : [input];
  if (!files.length) throw Error('未找到按 UID 命名的 JSON 文件');
  let legacy;
  await mkdir(out, { mode: 0o700 });
  let failed = 0;
  const renderer = values.cards ? await import('jsxp') : null;
  try {
    for (const f of files) {
      const uid = basename(f, '.json');
      try {
        if (!/^\d{9,10}$/.test(uid)) throw Error('请用 9 至 10 位 UID 命名 JSON 文件');
        const raw = await jsonFile(f);
        if (raw.uid != null && String(raw.uid) !== uid) throw Error('文件名与面板 UID 不一致');
        if (!Array.isArray(raw.avatars) && values.plugins) legacy ??= await legacyConverter(resolve(values.plugins));
        if (!Array.isArray(raw.avatars) && !legacy) throw Error('旧喵喵格式需要 --plugins 指定本地字典目录');
        const gs = Array.isArray(raw.avatars) ? raw : await legacy(raw);
        const profile = fromGsPanel(gs, uid);
        if (values.to === 'gspanel' && gs === raw) throw Error('该文件已经是 GsPanel 格式');
        const save = (filename, data) => writeFile(join(out, filename), data, { flag: 'wx', mode: 0o600 });
        await save(uid + '.json', JSON.stringify(values.to === 'miao' ? profile : gs, null, 2) + '\n');
        if (renderer) {
          const { default: Detail } = await import('../lib/img/views/ProfileDetailCard.js');
          for (const avatar of profile.avatars) {
            if (values.plugins) await localArt(resolve(values.plugins), avatar);
            const image = await renderer.renderComponentIsHtmlToBuffer(Detail, { data: { uid, game: 'gs', avatar } });
            if (!Buffer.isBuffer(image) || !image.length) throw Error('角色卡片渲染失败');
            await save(uid + '-' + avatar.id + '.png', image);
          }
        }
        console.log(uid, profile.avatars.length + ' 名角色');
      } catch (error) {
        failed++;
        console.error(basename(f), error.message);
      }
    }
  } finally {
    if (renderer) await (await renderer.picture())?.puppeteer.browser?.close();
  }
  console.log('成功 ' + (files.length - failed) + ' 份，失败 ' + failed + ' 份');
  if (failed) process.exitCode = 1;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  run().catch(e => {
    console.error(e.message);
    process.exitCode = 1;
  });
