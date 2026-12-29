import { GS_CHARACTER_DATA } from '@src/assets/gs/character/index.js';
import weapons from '@src/assets/gs/weaponDomains.json';
import type { AvatarInfo } from '@src/img/views/AvatarCard';
export type Schedule = { label: string; domains: { study: string; forge: string; books: { name: string }[]; ores: { name: string }[] }[] };
type Member = Pick<AvatarInfo, 'name' | 'icon' | 'rarity' | 'level' | 'weapon'>;
export function personalMaterials(schedule: Schedule, roster: Member[], requested = 1) {
  const groups: { domain: string; name: string; weapon: boolean; icon: string; members: Member[] }[] = [];
  const unique = [...new Map(roster.filter(x => x.name).map(x => [x.name, x])).values()].sort((a, b) => b.level - a.level);
  const talents = unique.map(a => ({ a, book: GS_CHARACTER_DATA[a.name]?.materials?.talent }));

  for (const row of schedule.domains) {
    for (const book of row.books) {
      const members = talents.filter(x => x.book?.split('」')[0] === book.name.split('」')[0]).map(x => x.a);

      if (members.length) {
        groups.push({ name: book.name.replace('教导', '哲学'), weapon: false, domain: row.study, icon: '', members });
      }
    }
    for (const ore of row.ores) {
      const members = unique.filter(a => a.weapon?.name && a.weapon.level < 90 && weapons[a.weapon.name as keyof typeof weapons]?.startsWith(ore.name));

      if (members.length) {
        groups.push({ name: ore.name, weapon: true, domain: row.forge, icon: '', members });
      }
    }
  }
  const blocks = groups.flatMap(g => Array.from({ length: Math.ceil(g.members.length / 5) }, (_, i) => ({ ...g, members: g.members.slice(i * 5, i * 5 + 5) })));
  const pages = Math.max(1, Math.ceil(blocks.length / 4));
  const page = Math.min(pages, Math.max(1, requested));

  return {
    page,
    pages,
    label: schedule.label,
    groups: blocks.slice((page - 1) * 4, page * 4),
    characters: groups.filter(g => !g.weapon).flatMap(g => g.members).length,
    equipped: groups.filter(g => g.weapon).flatMap(g => g.members).length,
    domains: new Set(groups.map(g => g.domain)).size
  };
}
