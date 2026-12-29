import { SR_FACE } from '../../assets/character/index.js';
import { loadCollection, resources } from './postCollection.js';
import { guidePage } from './communityGuide.js';
import { roleMatches } from './gsGuide.js';

const sources = {
    gs: [
        ['再无四月的友人A.', 428421],
        ['辅导员', 1164644],
        ['摸鱼摆烂夏日日', 1362644]
    ],
    sr: [
        ['小橙子阿', 1998643],
        ['紫喵Azunya', 2146693],
        ['让我摸个鱼吧Moyu', 2279356]
    ]
};
const third = ['雷电将军', '珊瑚宫心海', '菲谢尔', '托马', '八重神子', '九条裟罗', '辛焱', '神里绫华'];
function materialPosts(game, input, source) {
    return input.flatMap(x => {
        const title = x?.post?.subject;
        if (x?.post?.game_id !== resources[game].gid || typeof title !== 'string' || !Array.isArray(x.image_list)) {
            return [];
        }
        if (game === 'sr' && (source === 1 ? !/角色攻略/.test(title) || !/养成|材料/.test(title) : !/材料|素材/.test(title))) {
            return [];
        }
        const start = game === 'gs' ? [third.some(n => title.includes(n)) ? 2 : 1, 0, 2][source - 1] : [2, 0, 0][source - 1];
        let preferred = x.image_list[start];
        if (game === 'sr' && source === 1) {
            const portrait = (img) => img?.width === 1242 && img.height === 1600;
            if (portrait(preferred)) {
                preferred = [...x.image_list].reverse().find(portrait) ?? preferred;
            }
            else if (preferred?.height > preferred?.width * 2) {
                preferred = x.image_list.find(img => img?.width === 4026 && [2774, 2723].includes(img.height)) ?? preferred;
            }
        }
        const images = preferred ? [preferred, ...x.image_list.filter(y => y !== preferred)] : x.image_list;
        return [{ ...x, image_list: images }];
    });
}
function matchesMaterial(game, name, title) {
    if (game === 'gs') {
        return roleMatches(title, name);
    }
    const key = (s) => s.replace(/[\s·•・]/g, '');
    const text = key(title), n = key(name);
    if (!n || !text.includes(n)) {
        return false;
    }
    return ![...SR_FACE].some(other => key(other).length > n.length && key(other).includes(n) && text.includes(key(other)));
}
async function materialGuides(game, name, source, refresh, page) {
    const ids = source > 0 ? [source] : [1, 2, 3];
    const responses = await Promise.all(ids.map(async (id) => {
        const collection = await loadCollection(id, refresh, game, sources[game][id - 1], (posts, n) => materialPosts(game, posts, n), 'material-v2');
        if (!collection) {
            return null;
        }
        return { ...collection, posts: collection.posts.filter(p => p.images.length && matchesMaterial(game, name, p.title)) };
    }));
    return guidePage(name, source, page, 3, ids, responses);
}

export { matchesMaterial, materialGuides, materialPosts };
