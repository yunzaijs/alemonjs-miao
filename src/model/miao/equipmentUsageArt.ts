import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { artwork } from './materials.js';
import * as mhy from 'alemonjs-mhy';
import { catalog } from './wiki.js';
import { reportArt } from './report.js';
import type { equipmentUsage } from './lelaerApi.js';

export function setParts(name: string) {
  return name.split('+').map(s => {
    const match = /^(.+?)([24])$/.exec(s.trim());

    return match ? { name: match[1], label: match[1] + ' ×' + match[2] } : { name: s.trim(), label: s.trim() };
  });
}
export async function equipmentUsageArt(record: NonNullable<Awaited<ReturnType<typeof equipmentUsage>>>) {
  const [[role], weapons, sets] = await Promise.all([reportArt([record]), catalog(5).catch(() => []), catalog(218).catch(() => [])]);
  const icons = new Map<string, { name: string; icon: string }>();
  const rows = (items: typeof record.sets, isSet: boolean) => items.map(row => {
      const parts = isSet ? setParts(row.name) : [{ name: row.name, label: row.name }];
      const refs = parts.map(part => {
        const id = (isSet ? 'set:' : 'weapon:') + part.name;

        if (!icons.has(id)) {
          icons.set(id, {
            name: part.name,
            icon: artwork('gs', isSet ? 'artifact' : 'weapon', part.name) ?? (isSet ? sets : weapons).find(x => x.name === part.name)?.icon ?? ''
          });
        }

        return icons.get(id)!;
      });

      return { name: parts.map(p => p.label).join(' + '), rate: row.rate, refs };
    });
  const weaponRows = rows(role.weapons, false);
  const setRows = rows(role.sets, true);
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await prepare([...icons.values()].filter(r => r.icon)).catch(() => undefined);
  }
  const local = (items: typeof setRows) => items.map(({ name, rate, refs }) => ({ name, rate, icons: refs.map(r => r.icon).filter(icon => icon?.startsWith('data:image/')) }));

  return { ...role, weapons: local(weaponRows), sets: local(setRows) };
}
