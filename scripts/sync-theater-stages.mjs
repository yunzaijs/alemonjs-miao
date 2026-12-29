// Public enemy previews and roster rules. Optional argument is a directory of archived API responses.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const dir = process.argv[2];
const get = async (path, file) => {
  if (dir) return JSON.parse(await readFile(join(dir, file), 'utf8'));
  const res = await fetch('https://static.nanoka.cc/' + path, { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!res.ok) throw Error('Calendar response ' + res.status);
  return res.json();
};
const version = (await get('manifest.json', 'manifest.json')).gi.live;
if (!/^\d+(\.\d+){1,2}$/.test(version)) throw Error('Unknown version');
const list = await get('gi/' + version + '/rolecombat.json', 'rolecombat.json');
const data = {};
let count = 0;
for (const [id, entry] of Object.entries(list)) {
  const month = entry.begin.slice(0, 7).replace('-', '');
  if (!/^\d+$/.test(id) || !/^20\d\d(0[1-9]|1[0-2])$/.test(month) || data[month]) throw Error(month);
  const stage = await get('gi/' + version + '/zh/rolecombat/' + id + '.json', 'rooms40/' + id + '.json');
  if (stage.begin_time !== entry.begin) throw Error('Schedule mismatch ' + month);
  const difficulty = Math.max(...Object.keys(stage.difficulty_config).map(Number));
  const cfg = stage.difficulty_config[difficulty];
  const rows = [];
  for (const key of ['room', 'hard_room']) {
    for (const [n, room] of Object.entries(cfg[key] ?? {})) {
      const enemies = (room.monster_preview_list ?? []).map(e => e.name);
      if (!enemies.length) continue;
      if (enemies.some(name => typeof name !== 'string' || !name.trim()) || !Number.isInteger(room.monster_level)) throw Error(month + ' ' + n);
      rows.push({ act: Number(n), challenge: key === 'hard_room', level: room.monster_level, enemies });
    }
  }
  if (rows.length < 3) throw Error('Missing enemy data ' + month);
  const elements = stage.avatar_config.element_list.filter(Boolean);
  const invited = stage.avatar_config.invite_avatar_list.filter(Boolean);
  const opening = stage.avatar_config.buff_avatar_list.map(x => x.id).filter(Boolean);
  const minimum = cfg.minimum_avatar_level;
  if (
    !elements.length ||
    elements.some(i => !Number.isInteger(i) || i < 2 || i > 8) ||
    ![...invited, ...opening].every(Number.isSafeInteger) ||
    !Number.isInteger(minimum) ||
    minimum < 1
  )
    throw Error('Invalid roster rules ' + month);
  data[month] = { difficulty, rows, eligibility: { elements, invited, opening, minimum } };
  count += rows.length;
}
const url = new URL('../src/assets/gs/theaterStages.json', import.meta.url);
const old = await readFile(url, 'utf8')
  .then(JSON.parse)
  .catch(e => {
    if (e.code === 'ENOENT') return {};
    throw e;
  });
if (!count || Object.keys(old).some(k => !data[k])) throw Error('Incomplete calendar');
await writeFile(
  url,
  '{\n' +
    Object.entries(data)
      .map(([k, v]) => '  "' + k + '":' + JSON.stringify(v))
      .join(',\n') +
    '\n}\n'
);
console.log(version, Object.keys(data).length, count);
