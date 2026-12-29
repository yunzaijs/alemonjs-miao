import { createEvent, useSubscribe } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import * as mhy from 'alemonjs-mhy';
import { scopeKey, customAliases, findAliases, editAliases, roleAliases, gameNames } from '../../model/miao/roleAlias.js';
import RoleAliasCard, { aliasLines } from '../../img/views/RoleAliasCard.js';
import { sendRows } from './libraryReply.js';

const help = ['别名帮助', '/喵喵别名帮助'];
const list = ['全部列表', '/喵喵别名列表'];
const words = (s) => s.split(/[\s,，]+/).filter(Boolean);
const failed = '别名服务暂时不可用，请稍后重试。';
var roleAlias = async (e, next) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const scope = scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '');
    const text = e.MessageText.trim().slice(1);
    const match = /^(原神|星铁)?喵喵别名(星铁|原神|崩铁)?(设置|删除|帮助|列表)?(?:\s+(.+))?$/.exec(text);
    const old = /^(星铁|原神)?(?:(设置|配置)(\S+?)(?:别名|昵称)(?:\s+(.+))?|删除(?:别名|昵称)\s*(\S+)|(\S+?)(?:别名|昵称)(?:\s+第(\d{1,3})页)?)$/.exec(text);
    if (!match && !old) {
        return next();
    }
    const label = match?.[2] ?? match?.[1] ?? old?.[1];
    const game = label ? (label === '原神' ? 'gs' : 'sr') : undefined;
    const action = match ? (match[3] ?? '帮助') : old?.[2] ? '设置' : old?.[5] ? '删除' : '查询';
    const input = match?.[4] ?? old?.[7] ?? '';
    const setting = action === '设置', deleting = action === '删除';
    const master = event.IsMaster === true;
    const reply = (s) => sendRows(event, false, [[list, help]], s);
    if ((setting || deleting) && (!master || !scope)) {
        return reply('仅机器人主人可管理当前机器人的角色别名。');
    }
    const custom = action === '帮助' ? [] : await customAliases(scope).catch(() => null);
    if (!custom) {
        return reply(failed);
    }
    let role;
    let rows = custom.filter(x => !game || game === x.game);
    if (setting || deleting || action === '查询') {
        const term = old?.[3] ?? old?.[5] ?? old?.[6] ?? (setting ? words(input)[0] : input);
        if (!term) {
            return reply('请填写角色名和别名，例如 /喵喵别名设置 胡桃 小胡桃。');
        }
        const found = findAliases(term, game, custom);
        if (!found.length) {
            if (action === '查询') {
                return next();
            }
            return reply('找不到对应角色或别名，请检查游戏和角色名。');
        }
        if (found.length > 1) {
            return reply('两款游戏中均有此名称，请明确指定原神或星铁。');
        }
        role = found[0];
        if (deleting) {
            return reply(await editAliases(scope, master, role, null).catch(() => failed));
        }
        if (setting) {
            const values = old ? words(old[4] ?? '') : words(input).slice(1);
            if (values.length) {
                return reply(await editAliases(scope, master, role, values).catch(() => failed));
            }
            if (!old || !['message.create', 'private.message.create'].includes(event.name)) {
                return reply('请在角色名后输入别名，例如 /喵喵别名设置 胡桃 小胡桃。');
            }
            const target = role;
            const [sub] = useSubscribe(['message.create', 'private.message.create']);
            const token = sub.create(async (msg, pass) => {
                const raw = msg.MessageText?.trim() ?? '';
                if (msg.name !== event.name ||
                    scopeKey(msg.Platform, msg.BotId ?? msg.Target?.BotId ?? '') !== scope ||
                    msg.ChannelId !== event.ChannelId ||
                    msg.GuildId !== event.GuildId) {
                    pass(true);
                    return;
                }
                clearTimeout(timer);
                if (!raw || /^[/!！#＃*]/.test(raw) || !msg.IsMaster) {
                    pass(true);
                    sub.cancel(token);
                    return;
                }
                const result = raw === '取消' ? '已取消设置。' : await editAliases(scope, msg.IsMaster === true, target, words(raw)).catch(() => failed);
                await sendRows(msg, false, [[list, help]], result);
            }, ['UserId', 'Platform']);
            const timer = setTimeout(() => sub.cancel(token), 60000);
            timer.unref();
            return reply('请在 60 秒内发送 ' + role.name + ' 的别名，多个用空格隔开。发送「取消」可退出。');
        }
        rows = roleAliases(role, custom);
    }
    const pages = Math.max(1, Math.ceil(rows.length / 10));
    const page = Math.min(pages, Math.max(1, Number(/^第?(\d{1,3})页?$/.exec(input)?.[1] ?? 1)));
    const items = rows.slice((page - 1) * 10, page * 10);
    const faces = {};
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    if (typeof prepare === 'function') {
        await Promise.allSettled(['gs', 'sr'].map(async (g) => {
            const icons = [...new Set((role ? [role] : items).filter(x => x.game === g).map(x => x.name))].map(name => ({ name, icon: '' }));
            if (icons.length) {
                await prepare(icons, g);
            }
            for (const x of icons) {
                faces[x.name] = x.icon;
            }
        }));
    }
    const d = { game: role?.game ?? game, name: role?.name, items, page, pages, total: rows.length, help: action === '帮助', faces };
    const base = role ? '/' + gameNames[role.game] + role.name + '别名 第' : '/喵喵别名' + (game ? gameNames[game] : '') + '列表 第';
    const nav = [];
    if (page > 1) {
        nav.push(['上一页', base + (page - 1) + '页']);
    }
    if (page < pages) {
        nav.push(['下一页', base + (page + 1) + '页']);
    }
    const menu = role
        ? [['角色图鉴', '/' + gameNames[role.game] + role.name + '图鉴'], list, help]
        : [['原神列表', '/喵喵别名原神列表'], ['星铁列表', '/喵喵别名星铁列表'], d.help ? list : help];
    return sendRows(event, renderComponentIsHtmlToBuffer(RoleAliasCard, { data: d }), [nav, menu], [d.name ?? '角色别名', ...aliasLines(d).map(x => x.join('　')), rows.length || d.help ? '' : '暂无自定义别名'].join('\n'));
};

export { roleAlias as default };
