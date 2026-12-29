import { srArtName } from './srNames.js';
import { getCharacterFace } from '../../assets/character/index.js';
import { GS_CHARACTERS } from './characters.js';
import * as mhy from 'alemonjs-mhy';

const roster = Object.values(GS_CHARACTERS);
function characterMeta(input) {
    return roster.find(item => item.name === input) ?? roster.find(item => item.abbr === input);
}
async function reportArt(rows, kind = 'gs') {
    const icons = rows.map(({ name, avatar }) => ({
        name: kind === 'sr' ? srArtName(name) : name,
        icon: (kind === 'gs' || kind === 'sr' ? getCharacterFace(kind, name) : undefined) ??
            (kind === 'gs' && name === '旅行者' ? 'https://upload-bbs.mihoyo.com/game_record/genshin/character_icon/UI_AvatarIcon_PlayerGirl.png' : undefined) ??
            (typeof avatar === 'string' && /^https:\/\/[\w.-]+\.(?:mihoyo|miyoushe)\.com\//.test(avatar) ? avatar : '')
    }));
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    const missing = icons.filter(i => !i.icon.startsWith('data:image/'));
    if (typeof prepare === 'function' && missing.length) {
        await prepare(missing, kind).catch(() => undefined);
    }
    return rows.map((row, i) => ({ ...row, faceImg: icons[i].icon.startsWith('data:image/') ? icons[i].icon : undefined }));
}
async function reportBanner(records) {
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    if (typeof prepare !== 'function') {
        return;
    }
    const candidates = records.filter(r => r.banner?.startsWith('https://'));
    const priority = (url) => Number(/^https:\/\/upload-bbs\.(?:mihoyo|miyoushe)\.com\//.test(url ?? ''));
    const selected = candidates.sort((a, b) => priority(b.banner) - priority(a.banner)).slice(0, 2);
    if (!selected.length) {
        return;
    }
    const items = selected.map(row => ({ icon: row.banner }));
    await prepare(items, 'banner').catch(() => undefined);
    const index = items.findIndex(item => item.icon?.startsWith('data:image/'));
    if (index >= 0) {
        return { src: items[index].icon, version: selected[index].version, title: selected[index].title };
    }
}
function reportPage(text, items, size) {
    const pages = Math.max(1, Math.ceil(items.length / size));
    const page = Math.max(1, Math.min(pages, Number(text.match(/第(\d+)页$/)?.[1] ?? 1)));
    const base = text.replace(/\s*第\d+页$/, '');
    const buttons = [];
    if (page > 1) {
        buttons.push(['上一页', base + ' 第' + (page - 1) + '页']);
    }
    if (page < pages) {
        buttons.push(['下一页', base + ' 第' + (page + 1) + '页']);
    }
    return { items: items.slice((page - 1) * size, page * size), page, pages, buttons, label: '第 ' + page + ' / ' + pages + ' 页' };
}

export { characterMeta, reportArt, reportBanner, reportPage };
