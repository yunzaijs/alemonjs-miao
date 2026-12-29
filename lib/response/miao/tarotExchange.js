import { createEvent } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { exchangeScope, leaveExchange, startExchange, exchangeRecord, registerExchange, matchCards } from '../../model/miao/tarotExchange.js';
import { reportPage } from '../../model/miao/report.js';
import TarotExchangeCard from '../../img/views/TarotExchangeCard.js';
import { libraryReply, sendRows } from './libraryReply.js';

var tarotExchange = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const text = e.MessageText ?? '';
    const groups = miaoRouteRules.tarotExchange.exec(text)?.groups;
    const prefix = '/原神圣牌';
    const links = [
        ['我的收藏', prefix],
        ['社区帮助', '/喵喵社区帮助']
    ];
    const leave = ['撤回登记', prefix + '退出交换'];
    const reply = (message, buttons = links) => libraryReply(event, false, buttons, message);
    const bot = event.BotId ?? event.Target?.BotId;
    const guild = event.GuildId ?? '';
    const channel = event.ChannelId ?? '';
    if (!groups || event.IsPrivate || e.name.startsWith('private.') || !(guild || channel) || !event.Platform || !bot || !event.UserId) {
        return reply('圣牌交换仅在可识别的群聊或频道中开放，私聊可查看本人收藏。');
    }
    const scope = exchangeScope(event.Platform, bot, guild, channel, event.UserId);
    if (groups.leave) {
        const removed = await leaveExchange(scope).catch(() => null);
        return reply(removed === null ? '暂时无法撤回，请稍后重试。' : removed ? '已撤回本群圣牌交换登记。' : '本群暂无你的圣牌交换登记。');
    }
    const parse = Reflect.get(mhy, 'mihoyoTarotCollection');
    if (typeof parse !== 'function') {
        return reply('请更新 Mhy 至支持月谕圣牌收藏的版本。');
    }
    const ticket = await startExchange(scope).catch(() => null);
    if (!ticket) {
        return reply('暂时无法连接本群交换池，请稍后重试。');
    }
    const result = await mhy.queryMihoyoApi({ userId: event.UserId, game: 'gs', api: 'roleCombat', query: { need_detail: true }, cached: false });
    if (!result.success || !result.uid) {
        return reply(result.message ?? '请先登录原神。', [['登录教程', '/米游社ck帮助'], leave]);
    }
    const { cards, total } = parse(result.data);
    if (!cards.length || cards.length < total) {
        return reply('圣牌列表不完整，本次未更新登记。', [links[0], leave]);
    }
    const offer = groups.offer?.trim() ?? '';
    const record = exchangeRecord(scope, result.uid, event.UserName ?? '', cards);
    if (offer && !cards.some((c) => c.name.includes(offer))) {
        return reply('未找到该圣牌，请核对卡名。本次未更新登记。', [links[0], leave]);
    }
    const others = await registerExchange(scope, ticket, record).catch(() => undefined);
    if (!others) {
        return reply(others === null ? '登记已撤回或已被新请求替代。' : '交换池暂不可用，请稍后重试。', [links[0], leave]);
    }
    const matches = matchCards(record, others, offer);
    const { items, label, buttons } = reportPage(text, matches, 4);
    const reason = !record.need.length ? '已集齐全部圣牌' : !offer && !record.give.length ? '暂无多余圣牌' : '暂无双方都能补齐缺牌的群友';
    const data = { display: record.display, offer, give: record.give, need: record.need, items, label, reason, count: matches.length };
    const summary = [
        record.display + ' · 已登记本群 30 天',
        offer ? '声明提供 ' + offer : '重复卡匹配',
        ...(items.length ? items.map(r => r.display + ' · 给出 ' + r.give.join('、') + ' · 换回 ' + r.receive.join('、')) : [reason]),
        '仅匹配，请在游戏内确认交换。'
    ].join('\n');
    return sendRows(event, renderComponentIsHtmlToBuffer(TarotExchangeCard, { data }), [buttons, [['重新匹配', prefix + '交换'], links[0], leave]], summary);
};

export { tarotExchange as default };
