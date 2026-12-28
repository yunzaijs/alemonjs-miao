import AbyssUsageCard from '../../img/views/AbyssUsageCard.js';
import AbyssStatCard from '../../img/views/AbyssStatCard.js';
import { getAbyssRank } from '../../model/miao/lelaerApi.js';
import { reportPage, reportArt, characterMeta } from '../../model/miao/report.js';
import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { libraryReply } from './libraryReply.js';

var abyssUsage = async (e) => {
    const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
    const text = e.MessageText ?? '';
    const hard = /幽境|危战/.test(text);
    const subject = hard ? '幽境危战' : '深渊';
    const metric = /命座|命之座/.test(text) ? 'constellation' : text.includes('持有') ? 'ownership' : text.includes('出场') ? 'appearance' : 'usage';
    const average = metric === 'constellation';
    const ownership = average || metric === 'ownership';
    const title = ownership ? (average ? '角色平均命座' : '角色持有率') : subject + (metric === 'appearance' ? '出场率' : '使用率');
    const result = await getAbyssRank(hard ? 'hard' : 'abyss', metric);
    if (!result?.data.length) {
        return libraryReply(event, false, [['社区帮助', '/喵喵社区帮助']], title + '暂无有效社区样本，请稍后重试。');
    }
    const { items, buttons, label } = reportPage(text, result.data, ownership ? 16 : 30);
    const rows = await reportArt(items);
    const list = rows.map(x => {
        const meta = characterMeta(x.name);
        return {
            name: x.name,
            rarity: [4, 5].includes(x.star) ? x.star : (meta?.rarity ?? 0),
            element: meta?.element ?? '',
            faceImg: x.faceImg,
            rankClass: metric === 'usage' ? x.rank_class : 'other',
            useRate: x.rate,
            holdRate: x.own_rate,
            avgCons: x.collection
        };
    });
    const caption = [result.sample && '有效样本 ' + result.sample.toLocaleString('zh-CN'), label].filter(Boolean).join(' · ');
    const scope = ownership ? '深渊样本' : metric === 'appearance' ? '出场数 ÷ 有效样本数' : '按来源使用率分级';
    const data = { title, version: result.version, caption, update: [result.update, result.difficulty, scope].filter(Boolean).join(' · '), list, average };
    if (ownership) {
        buttons.push(average ? ['持有率', '/喵喵角色持有率'] : ['平均命座', '/喵喵角色命座统计'], ['深渊使用率', '/喵喵深渊使用率']);
    }
    else {
        const toggle = metric === 'usage' ? '出场率' : '使用率';
        buttons.push([toggle, '/喵喵' + subject + toggle], hard ? ['深渊', '/喵喵深渊使用率'] : ['幽境危战', '/喵喵幽境危战使用率']);
    }
    buttons.push(['社区帮助', '/喵喵社区帮助']);
    const fallback = [title, caption, ...rows.map(x => x.name + ' ' + x.rate.toFixed(1) + (average ? ' 命' : '%')), data.update].join('\n');
    const image = ownership ? renderComponentIsHtmlToBuffer(AbyssStatCard, { data }) : renderComponentIsHtmlToBuffer(AbyssUsageCard, { data });
    return libraryReply(event, image.catch(() => false), buttons, fallback);
};

export { abyssUsage as default };
