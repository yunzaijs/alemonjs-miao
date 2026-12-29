import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { loadPools, poolPage, waitText } from '../../model/miao/zzzPools.js';
import ZzzPools from '../../img/views/ZzzPools.js';
import { sendRows } from './libraryReply.js';

var zzzPools = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const [, version, name, action, num] = miaoRouteRules.zzzPools.exec(e.MessageText.trim()) ?? [];
    const buttons = [
        [
            ['历史', '/绝区零卡池历史'],
            ['复刻', '/绝区零复刻统计'],
            ['游戏公告', '/绝区零公告'],
            ['帮助', '/喵喵社区帮助']
        ]
    ];
    const archive = await loadPools().catch(() => null);
    if (!archive) {
        return sendRows(event, false, buttons, '调频档案暂时不可用，请稍后重试。');
    }
    const data = poolPage(archive, version || name || '', action === '复刻统计', Number(num || 1));
    buttons.unshift([
        ['S代理人', '/绝区零S级代理人复刻统计'],
        ['A代理人', '/绝区零A级代理人复刻统计'],
        ['S音擎', '/绝区零S级音擎复刻统计'],
        ['A音擎', '/绝区零A级音擎复刻统计']
    ]);
    const base = '/' +
        e.MessageText.trim()
            .slice(1)
            .replace(/\s+第\d+页$/, '');
    const nav = [];
    if (data.page > 1) {
        nav.push(['上一页', base + ' 第' + (data.page - 1) + '页']);
    }
    if (data.page < data.pages) {
        nav.push(['下一页', base + ' 第' + (data.page + 1) + '页']);
    }
    if (nav.length) {
        buttons.unshift(nav);
    }
    return sendRows(event, renderComponentIsHtmlToBuffer(ZzzPools, { data }), buttons, [
        '国际服调频档案 · ' + archive.checked,
        ...data.rows.map(r => r.version + ' ' + r.name + ' ' + (data.ranking ? waitText(r) : r.start) + ' 复刻' + (r.count - 1) + '次'),
        data.total ? '' : '未收录匹配条目'
    ].join('\n'));
};

export { zzzPools as default };
