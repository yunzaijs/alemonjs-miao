import { skillIcons } from '../../src/model/miao/skillIcons.ts';
import { cache, catalog, detail, mapLimit, image } from './wiki.mjs';
import { writeFile } from 'node:fs/promises';
for (const game of ['gs', 'sr']) {
  const list = [];
  for (const row of await catalog(game, 'face')) {
    const data = await detail(game, row.content_id);
    const modules = (data.rpg_new_tmp_content ?? data).modules;
    const icons = skillIcons(modules ?? []);
    const groups = {};
    for (const [key, url] of Object.entries(icons)) {
      const kind = key.split(':')[0];
      (groups[kind] ??= []).push([key.slice(kind.length + 1), url]);
    }
    list.push({ name: row.title, id: row.content_id, ...groups });
  }
  await writeFile(cache + '/' + game + '-skills.json', JSON.stringify(list));
  const urls = [...new Set(list.flatMap(r => [...(r.talent ?? []), ...(r.cons ?? [])].map(x => x[1])))];
  let errors = 0;
  await mapLimit(
    urls,
    async u => {
      try {
        if (!(await image(u))) errors++;
      } catch {
        errors++;
      }
    },
    6
  );
  console.log(game, urls.length, errors);
}
