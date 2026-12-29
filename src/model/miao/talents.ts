import { GS_CHARACTER_DATA } from '@src/assets/gs/character/index.js';
import type { Schedule } from './personalMaterials';
import type { AvatarInfo } from '@src/img/views/AvatarCard';

type Detail = { base?: { id?: number }; skills?: { level?: number; skill_type?: number }[] };
export function talentReport(roster: AvatarInfo[], details: Detail[], schedule: Schedule | undefined, requested: number) {
  const skills = new Map(details.map(row => [Number(row?.base?.id), row?.skills]));
  const books = new Set(schedule?.domains.flatMap(d => d.books.map(b => b.name.split('」')[0])));
  const rows = roster
    .flatMap(a => {
      const book = GS_CHARACTER_DATA[a.name]?.materials?.talent;

      if (schedule && (!book || !books.has(book.split('」')[0]))) {
        return [];
      }
      const raw = skills.get(a.id);
      const active = Array.isArray(raw) ? raw.filter(s => Number(s?.skill_type) === 1).slice(0, 3) : [];
      const levels = [0, 1, 2].map(i => {
        const n = Number(active[i]?.level);

        return Number.isInteger(n) && n > 0 && n <= 15 ? n : undefined;
      });
      const sum = levels.every(n => n !== undefined) ? levels.reduce<number>((v, n) => v + (n ?? 0), 0) : 0;

      return [
        {
          name: a.name,
          weapon: a.weapon?.name ? a.weapon.name + (a.weapon.level ? ' Lv.' + a.weapon.level : '') : '武器未提供',
          rank: a.actived_constellation_num,
          icon: a.icon,
          rarity: a.rarity,
          level: a.level,
          book,
          levels,
          sum
        }
      ];
    })
    .sort((a, b) => b.sum - a.sum || b.level - a.level || a.name.localeCompare(b.name, 'zh'));
  const pages = Math.max(1, Math.ceil(rows.length / 10)),
    page = Math.max(1, Math.min(requested, pages));
  const known = rows.flatMap(r => r.levels.filter((n): n is number => n !== undefined));

  return {
    page,
    pages,
    total: rows.length,
    missing: rows.filter(r => !r.sum).length,
    distribution: [known.filter(n => n < 7).length, known.filter(n => n >= 7 && n < 10).length, known.filter(n => n >= 10).length],
    items: rows.slice((page - 1) * 10, page * 10)
  };
}
