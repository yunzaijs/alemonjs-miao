import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { materialGuides } from '../../model/miao/materialGuide.js';
import { guideRequest } from '../../model/miao/characterGuide.js';
import { gsSources, gsRole } from '../../model/miao/gsGuide.js';
import { guidePreferences, collections, guides } from '../../model/miao/communityGuide.js';
import CommunityGuideCard from '../../img/views/CommunityGuideCard.js';
import { sendRows } from './libraryReply.js';

var communityGuide = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const textInput = e.MessageText.trim();
    const mg = (miaoRouteRules.materialGuide.exec(textInput) ?? miaoRouteRules.updateMaterial.exec(textInput))?.groups;
    if (mg) {
        const role = guideRequest(textInput[0] + (textInput.startsWith('原神', 1) ? '原神' : textInput.startsWith('星铁', 1) ? '星铁' : '') + mg.character + '素材');
        if (!role) {
            return sendRows(event, false, [[['资料帮助', '/喵喵资料帮助']]], '请核对游戏和角色名称。');
        }
        const { game, name } = role;
        const prefix = (game === 'gs' ? '/原神' : '/星铁') + name;
        const source = mg.source === 'all' ? 0 : Number(mg.source ?? -1);
        const result = await materialGuides(game, name, source, !!mg.force, Number(mg.page ?? 1));
        return sendGuide(event, result, game, prefix + '突破', ['本地素材', prefix + '素材'], true);
    }
    const gs = miaoRouteRules.gsRoleGuide.exec(textInput);
    const game = gs ? 'gs' : 'zzz';
    const prefix = gs ? '/原神' : '/绝区零';
    const g = (gs ?? miaoRouteRules.zzzGuide.exec(textInput))?.groups;
    const help = ['攻略帮助', prefix + '攻略帮助'];
    const bot = event.BotId ?? event.Target?.BotId ?? '';
    const prefs = await guidePreferences(event.Platform, bot, g?.setting, g?.value, event.IsMaster === true, game).catch(() => {
        return g?.setting ? '暂时无法保存攻略设置。' : { source: 1, limit: 7 };
    });
    if (typeof prefs === 'string') {
        return sendRows(event, false, [[help]], prefs);
    }
    if (!g?.name) {
        return sendRows(event, renderComponentIsHtmlToBuffer(CommunityGuideCard, { data: null, game }), [
            [
                gs ? ['胡桃', '/原神胡桃攻略all'] : ['艾莲', '/绝区零艾莲攻略all'],
                gs ? ['心海', '/原神心海攻略all'] : ['星见雅', '/绝区零星见雅攻略all'],
                ['社区帮助', '/喵喵社区帮助']
            ]
        ], (gs ? gsSources.map(x => x[0]) : collections.map(x => x[0])).map((name, i) => name + ' ' + prefix + (gs ? '胡桃' : '艾莲') + '攻略' + (i + 1)).join('\n'));
    }
    const name = gs ? (gsRole(g.name)?.name ?? g.name) : g.name;
    const base = prefix + name + '攻略';
    const all = ['全部来源', base + 'all'];
    const id = g.source?.toLowerCase() === 'all' ? 0 : Number(g.source ?? prefs.source);
    if (id > collections.length) {
        return sendRows(event, false, [[all, help]], '请选择来源 1 至 7，或用 all 查看全部。');
    }
    let data = await guides(name, id, !!g.force, Number(g.page || 1), prefs.limit, game);
    if (!g.source && id && !data.selected) {
        data = await guides(name, 0, false, 1, prefs.limit, game);
    }
    return sendGuide(event, data, game, base, help);
};
async function sendGuide(event, data, game, base, help, material = false) {
    const id = data.source;
    const all = ['全部来源', base + 'all'];
    const post = data.selected;
    const rows = [];
    if (post) {
        const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
        if (data.preview.icon && typeof prepare === 'function') {
            await prepare([data.preview]);
        }
        const nav = [];
        if (data.page > 1) {
            nav.push(['上一张', base + id + ' 第' + (data.page - 1) + '页']);
        }
        if (data.page < data.pages) {
            nav.push(['下一张', base + id + ' 第' + (data.page + 1) + '页']);
        }
        nav.push(['作者原帖', post.url]);
        if (data.original) {
            nav.push(['原图', data.original]);
        }
        rows.push(nav);
    }
    else {
        const nav = [];
        if (data.page > 1) {
            nav.push(['上一页', base + 'all 第' + (data.page - 1) + '页']);
        }
        if (data.page < data.pages) {
            nav.push(['下一页', base + 'all 第' + (data.page + 1) + '页']);
        }
        if (nav.length) {
            rows.push(nav);
        }
        const sources = data.rows.map(p => [p.source + ' ' + p.author.slice(0, 7), base + p.source]);
        while (sources.length) {
            rows.push(sources.splice(0, 3));
        }
    }
    if (material) {
        rows.push([all, help, ['养成计算', base.slice(0, -2) + '养成']]);
    }
    else {
        rows.push(data.source ? [all, help] : [help, ['社区帮助', '/喵喵社区帮助']]);
    }
    const text = data.rows.length
        ? data.rows.map(p => p.author + ' · ' + p.date + ' ' + p.title + '\n' + p.url).join('\n')
        : '没有可用的匹配攻略，请尝试其他来源。';
    return sendRows(event, renderComponentIsHtmlToBuffer(CommunityGuideCard, { data, game, material }), rows, text);
}

export { communityGuide as default };
