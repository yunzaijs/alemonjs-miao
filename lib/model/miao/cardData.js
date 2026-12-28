import { getCharacterFace } from '../../assets/character/index.js';

function text(...values) {
    return values.find((value) => typeof value === 'string' && !!value.trim()) ?? '';
}
function cardAvatars(game, data) {
    const rows = [data?.avatars, data?.avatar_list, data?.avatar_basic_list, data?.list].find(value => Array.isArray(value) && value.length);
    if (!Array.isArray(rows)) {
        return [];
    }
    return rows
        .filter(a => a && typeof a === 'object')
        .map((a) => {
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
            weapon: a.weapon,
            image: text(a.image),
            icon: local ?? text(a.icon, a.avatar_icon, a.role_square_url, a.image_url, a.avatar_icon_url, a.square_icon)
        };
    });
}
function challengeFloors(details) {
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
            : []);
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

export { cardAvatars, challengeFloors };
