import { createEvent } from 'alemonjs';
import { libraryReply } from './libraryReply.js';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { customAliases, scopeKey } from '../../model/miao/roleAlias.js';
import { libraryQuery } from '../../model/miao/library.js';
import FilterHelpCard, { filterExamples } from '../../img/views/FilterHelpCard.js';
import LibraryCard from '../../img/views/LibraryCard.js';
import { reportArt } from '../../model/miao/report.js';

var library = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const text = e.MessageText ?? '';
    if (/角色筛选\s*(?:帮助|说明)$/.test(text)) {
        const rail = text.includes('星铁');
        const examples = filterExamples(rail);
        const actions = examples.slice(0, 3).map(x => [x.label, x.command]);
        actions.push([rail ? '原神筛选' : '星铁筛选', rail ? '/原神角色筛选帮助' : '/星铁角色筛选帮助']);
        return libraryReply(event, renderComponentIsHtmlToBuffer(FilterHelpCard, { rail, examples }), actions, examples.map(x => x.command + ' · ' + x.desc).join('\n'));
    }
    const custom = /角色(?:对比|筛选)/.test(text) ? await customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '')).catch(() => []) : [];
    const data = libraryQuery(text, custom);
    const buttons = [];
    if (data.page > 1) {
        buttons.push(['上一页', data.base + ' 第' + (data.page - 1) + '页']);
    }
    if (data.page < data.pages) {
        buttons.push(['下一页', data.base + ' 第' + (data.page + 1) + '页']);
    }
    if (data.mode === '角色筛选') {
        buttons.push(['筛选帮助', data.game === 'gs' ? '/原神角色筛选帮助' : '/星铁角色筛选帮助']);
    }
    if (data.railMaterials) {
        for (const item of data.items.slice(0, 2)) {
            if (item.guide) {
                buttons.push([item.guide + '材料', '/星铁' + item.guide + '全行迹材料']);
            }
        }
    }
    buttons.push(['喵喵帮助', '/喵喵帮助']);
    const fallback = data.total
        ? [
            data.base,
            ...data.items.map(({ role, detail }) => [role.name, ...role.tags, data.compare ? role.stats.join(' / ') : '', detail].filter(Boolean).join(' · '))
        ].join('\n')
        : data.hint;
    const faces = await reportArt(data.items.map(x => x.role), data.game);
    const materialIcon = data.singleMaterial ? (await reportArt([{ name: data.singleMaterial }], 'railMaterial'))[0].faceImg : undefined;
    const image = renderComponentIsHtmlToBuffer(LibraryCard, { data, materialIcon, faces: faces.map(x => x.faceImg) }).catch(() => false);
    return libraryReply(event, image, buttons, fallback);
};

export { library as default };
