import GachaDetailCard from '../../img/views/GachaDetailCard.js';
import GachaStatCard from '../../img/views/GachaStatCard.js';
import * as mhy from 'alemonjs-mhy';
import { parseGachaLink, queryGacha, analyzeAllGacha, prepareGachaArt } from '../../model/miao/gachaLog.js';
import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { libraryReply } from './libraryReply.js';

function parseGachaType(text, game) {
    const msg = text.replace(/(!|！|\/|#|＃|喵喵|星铁|抽卡|记录|祈愿|分析|池)/g, '');
    if (game === 'sr') {
        if (/常驻/.test(msg)) {
            return 1;
        }
        if (/联动武器|武器联动|联动光锥|光锥联动/.test(msg)) {
            return 22;
        }
        if (/联动角色|角色联动/.test(msg)) {
            return 21;
        }
        if (/武器|光锥/.test(msg)) {
            return 12;
        }
        return 11;
    }
    if (/常驻/.test(msg)) {
        return 200;
    }
    if (/武器/.test(msg)) {
        return 302;
    }
    if (/集录/.test(msg)) {
        return 500;
    }
    return 301;
}
async function gachaReply(e, detail) {
    const text = e.MessageText ?? '';
    const importing = /^https:/i.test(text);
    if (importing) {
        e.MessageText = '[喵喵 抽卡授权 已隐藏]';
    }
    const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
    const hint = (msg) => libraryReply(event, false, [['喵喵帮助', '/喵喵帮助']], msg);
    if (importing && e.name !== 'private.message.create') {
        return hint('抽卡链接含有授权信息，请撤回并仅在私聊中发送。');
    }
    const access = importing ? parseGachaLink(text) : null;
    if (importing && !access) {
        return hint('请复制完整的原神祈愿或星铁跃迁记录链接，单独私聊发送。');
    }
    const game = access?.game ?? (/星铁/.test(text) || e.miao?.game === 'sr' ? 'sr' : 'gs');
    const uid = await mhy.getUserMainUid(event.UserId, game);
    const prefix = game === 'sr' ? '/星铁' : '/原神';
    if (!uid) {
        return libraryReply(event, false, [['账号帮助', '/米哈游帮助']], '请先绑定' + prefix.slice(1) + ' UID，再私聊导入抽卡记录。');
    }
    const pool = detail || (!importing && /常驻|联动|武器|光锥|角色|集录|up/.test(text)) ? parseGachaType(text, game) : undefined;
    if (!importing && (game === 'gs' ? /联动|光锥/ : /集录/).test(text)) {
        return hint('当前游戏没有此卡池，请核对游戏名称。');
    }
    const { pools, notice } = await queryGacha(event.UserId, uid, game, access ?? undefined, pool);
    const summary = analyzeAllGacha(pools, game, pool);
    const actions = [
        [detail ? '全部统计' : '角色池记录', prefix + (detail ? '抽卡统计' : '抽卡记录')],
        ['喵喵帮助', '/喵喵帮助']
    ];
    const analysis = summary.analyses[0];
    const pages = detail && analysis ? Math.ceil(analysis.fiveStarCount / 12) : 0;
    const page = Math.max(1, Math.min(pages, Number(text.match(/第(\d+)页$/)?.[1] ?? 1)));
    if (detail && analysis) {
        analysis.fiveStarList = analysis.fiveStarList.slice((page - 1) * 12, page * 12);
        const base = text.replace(/\s*第\d+页$/, '');
        if (page < pages) {
            actions.unshift(['下一页', base + ' 第' + (page + 1) + '页']);
        }
        if (page > 1) {
            actions.unshift(['上一页', base + ' 第' + (page - 1) + '页']);
        }
    }
    const empty = notice || '暂无记录，请私聊发送' + (game === 'sr' ? '星铁跃迁' : '原神祈愿') + '记录链接。';
    const data = { uid, game, ...summary, notice: summary.totalCount ? notice : empty };
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    if (typeof prepare === 'function') {
        await prepareGachaArt(summary.analyses, game, (items, kind) => prepare(items, kind));
    }
    const image = detail && summary.analyses.length
        ? renderComponentIsHtmlToBuffer(GachaDetailCard, { data: { ...data, analysis, page, pages } })
        : renderComponentIsHtmlToBuffer(GachaStatCard, { data });
    const fallback = summary.totalCount
        ? [
            notice,
            prefix.slice(1) + ' UID ' + uid,
            ...summary.analyses.map(a => a.gachaTypeName + ' ' + a.totalCount + ' 抽 · 五星 ' + a.fiveStarCount + ' · 已垫 ' + a.pityCount)
        ]
            .filter(Boolean)
            .join('\n')
        : empty;
    return libraryReply(event, image.catch(() => false), actions, fallback);
}

export { gachaReply };
