import type { AvatarInfo } from '../../img/views/AvatarCard.js';
import type { AbyssData } from '../../img/views/AbyssCard.js';
import { getCharacterFace } from '../../assets/character/index.js';

type Row = Record<string, unknown>;

function text(...values: unknown[]) {
  return values.find((value): value is string => typeof value === 'string' && !!value.trim()) ?? '';
}

// 原神角色列表、星铁和绝区零基础角色接口、账号首页摘要使用不同字段。
export function cardAvatars(game: string, data?: Row): AvatarInfo[] {
  const rows = [data?.avatars, data?.avatar_list, data?.avatar_basic_list, data?.list].find(value => Array.isArray(value) && value.length);

  if (!Array.isArray(rows)) {
    return [];
  }

  return rows
    .filter(a => a && typeof a === 'object')
    .map((a: Row) => {
      const name = text(a.name, a.name_mi18n, a.full_name_mi18n, a.avatar_name);
      const local = game === 'zzz' ? undefined : getCharacterFace(game === 'sr' ? 'sr' : 'gs', name);

      return {
        id: Number(a.id ?? a.avatar_id),
        name,
        level: Number(a.level ?? 0),
        element: text(a.element, a.element_type_name, a.camp_name_mi18n),
        rarity: a.rarity === 'S' ? 5 : a.rarity === 'A' ? 4 : Number(a.rarity) || 4,
        actived_constellation_num: Number(a.actived_constellation_num ?? a.rank ?? 0),
        fetter: Number(a.fetter ?? 0),
        weapon: a.weapon as AvatarInfo['weapon'],
        image: text(a.image),
        icon: local ?? text(a.icon, a.avatar_icon, a.role_square_url, a.image_url, a.avatar_icon_url, a.square_icon)
      };
    });
}

interface SrFloor {
  name: string;
  star_num: number;
  round_num: number;
  node_1?: { avatars: Row[] };
  node_2?: { avatars: Row[] };
}

export function challengeFloors(details: SrFloor[]): AbyssData['floors'] {
  return details.map((floor, i) => {
    const star = Math.max(0, Math.min(3, Number(floor.star_num) || 0));
    const battles = [floor.node_1, floor.node_2].flatMap((node, j) => node
        ? [
            {
              index: j + 1,
              timestamp: j ? '下半' : '上半',
              avatars: cardAvatars('sr', { avatars: node.avatars })
            }
          ]
        : []
    );

    return {
      index: i + 1,
      name: floor.name,
      rounds: floor.round_num,
      icon: '',
      is_unlock: true,
      settle_time: '',
      star,
      max_star: 3,
      levels: [{ index: 1, star, max_star: 3, battles }]
    };
  });
}
