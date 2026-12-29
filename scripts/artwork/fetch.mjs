import { catalog, channels, detail, image, mapLimit, source, cache } from './wiki.mjs';
import { mkdir } from 'node:fs/promises';
await mkdir(cache, { recursive: true });
for (const game of ['gs', 'sr', 'zzz']) {
  for (const [kind, id] of Object.entries(channels[game])) {
    const rows = await catalog(game, kind);
    let errors = 0;
    await mapLimit(rows, async row => {
      if (game !== 'zzz' && kind === 'face') await detail(game, row.content_id);
      if (game !== 'zzz' && kind === 'artifact') return;
      try {
        if (!(await image(source(row, id)))) errors++;
      } catch {
        errors++;
      }
    });
    console.log(game, kind, rows.length, '下载失败', errors);
  }
}
