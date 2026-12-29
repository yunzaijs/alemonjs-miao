import AbyssUsageCard from '../../img/views/AbyssUsageCard.js';
import AbyssStatCard from '../../img/views/AbyssStatCard.js';
import UsageChanges from '../../img/views/UsageChanges.js';
import { getAbyssRank, usageChanges } from '../../model/miao/lelaerApi.js';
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
    const title = ownership ? (hard ? '幽境' : '角色') + (average ? '平均命座' : '持有率') : subject + (metric === 'appearance' ? '出场率' : '使用率');
    const trend = text.includes('使用率变化');
    const field = ownership ? (average ? '平均命座' : '持有率') : trend ? '使用率变化' : metric === 'appearance' ? '出场率' : '使用率';
    const floor = text.match(/深渊第?(9|10|11|12|九|十|十一|十二)层/)?.[1];
    const level = text.match(/(?:幽境危战|幽境|危战)(?:第|难度)?(5&6|5和6|五和六|五|六|5|6)/)?.[1];
    if (floor && !['12', '十二'].includes(floor)) {
        return libraryReply(event, false, [
            ['深渊统计', '/原神深渊' + field],
            ['个人战绩', '/原神深渊第' + floor + '层']
        ], '社区接口没有该层的独立样本，可查看深渊汇总或自己的分层战绩。');
    }
    const result = await getAbyssRank(hard ? 'hard' : 'abyss', metric);
    if (!result?.data.length) {
        return libraryReply(event, false, [['社区帮助', '/喵喵社区帮助']], title + '暂无有效社区样本，请稍后重试。');
    }
    if (level && (!['5&6', '5和6', '五和六'].includes(level) || result.difficulty !== '难度5&6')) {
        return libraryReply(event, false, [
            ['幽境统计', '/原神幽境危战' + field],
            ['个人战绩', '/原神幽境危战']
        ], '社区数据仅提供' + (result.difficulty ?? '合并样本') + '统计，不能拆分为指定难度。');
    }
    if (trend) {
        const changes = usageChanges(result.data);
        const back = ['使用率', '/原神' + subject + '使用率'];
        if (!changes.length) {
            return libraryReply(event, false, [back], '缺少两期可比较的' + subject + '使用率。');
        }
        const page = reportPage(text, changes, 12);
        const list = await reportArt(page.items);
        return libraryReply(event, renderComponentIsHtmlToBuffer(UsageChanges, {
            data: {
                subject,
                list,
                version: result.version,
                caption: [result.difficulty, page.label].filter(Boolean).join(' · '),
                update: result.update + ' · 仅包含两期都有数据的角色'
            }
        }), [...page.buttons, back, [subject + '配队', '/原神' + subject + '配队']], [subject + '使用率变化 · 百分点', ...list.map(x => x.name + ' ' + x.previous + '% → ' + x.rate + '%')].join('\n'));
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
    const caption = [hard ? result.difficulty : floor ? '十二层参考' : '', result.sample && '有效样本 ' + result.sample.toLocaleString('zh-CN'), label]
        .filter(Boolean)
        .join(' · ');
    const scope = ownership ? subject + '样本' : metric === 'appearance' ? '出场数 ÷ 有效样本数' : '按来源使用率分级';
    const version = hard ? result.version.replace(/^当前版本[：:]\s*/, '') : result.version;
    const data = { subject, title, version, caption, update: [result.update, scope].filter(Boolean).join(' · '), list, average };
    if (ownership) {
        const base = hard ? '/原神幽境危战' : '/喵喵角色';
        buttons.push(average ? ['持有率', base + '持有率'] : ['平均命座', base + '命座统计'], hard ? ['使用率', '/原神幽境危战使用率'] : ['命座分布', '/原神角色命座分布']);
    }
    else {
        const toggle = metric === 'usage' ? '出场率' : '使用率';
        buttons.push([toggle, '/喵喵' + subject + toggle], hard ? ['深渊', '/喵喵深渊使用率'] : ['幽境危战', '/喵喵幽境危战使用率']);
    }
    if (!ownership) {
        buttons.push(['两期变化', '/原神' + subject + '使用率变化']);
    }
    if (buttons.length < 5) {
        buttons.push(hard ? ['幽境配队', '/原神幽境配队'] : ['社区帮助', '/喵喵社区帮助']);
    }
    const fallback = [
        title,
        caption,
        ...rows.map(x => x.name + ' ' + (x.rate > 0 && x.rate < 0.05 ? '<0.1' : x.rate.toFixed(1)) + (average ? ' 命' : '%')),
        data.update
    ].join('\n');
    const image = ownership ? renderComponentIsHtmlToBuffer(AbyssStatCard, { data }) : renderComponentIsHtmlToBuffer(AbyssUsageCard, { data });
    return libraryReply(event, image.catch(() => false), buttons, fallback);
};

export { abyssUsage as default };
