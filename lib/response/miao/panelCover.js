import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { coverKey, attachment, editCover, covers } from '../../model/miao/panelCover.js';
import PanelCovers from '../../img/views/PanelCovers.js';
import { libraryReply, sendRows } from './libraryReply.js';

var panelCover = async (e) => {
    const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
    const g = miaoRouteRules.panelCover.exec(e.MessageText.trim())?.groups;
    if (!g) {
        return;
    }
    const name = g.role, op = g.op, game = g.scope === '星铁' ? 'sr' : 'gs';
    const key = coverKey(event, game, name);
    const base = '/' + g.scope;
    const list = ['配图列表', base + name + '面板图列表'];
    const help = ['面板帮助', '/喵喵面板帮助'];
    const reply = (text) => libraryReply(event, false, [list, help], text);
    if (!key) {
        return reply('请核对机器人身份、游戏与角色名。');
    }
    const master = event.IsMaster === true;
    if (op && !master) {
        return reply('只有机器人主人能上传、切换或删除面板图。');
    }
    try {
        if (op === '上传' || op === '添加') {
            const images = ('MessageMedia' in event ? event.MessageMedia : undefined)?.filter(i => i.Type === 'image') ?? [];
            if (images.length !== 1 || !images[0].Url) {
                return reply('请随指令附上一张 PNG、JPEG 或 WebP 图片，限 5 MB，建议横图。');
            }
            const image = await attachment(images[0].Url).catch(() => null);
            if (!image) {
                return reply('读取图片失败，请检查附件来源、格式或大小，图片不超过 1600 万像素。');
            }
            const status = await editCover(key, 'add', '', image);
            if (status === '重复') {
                return reply('已有这张配图。');
            }
            if (status === '已满') {
                return reply('每个角色最多 6 张配图，请先删除不需要的配图。');
            }
        }
        else if (op) {
            const item = (await covers(key)).find(i => i.slot === g.slot);
            if (!item) {
                return reply('找不到该编号，请重新查看配图列表。');
            }
            if (op === '删除') {
                return libraryReply(event, false, [['确认删除', base + '确认删除' + name + '面板图' + g.slot + ' ' + item.id], list], '将删除' + name + '的第 ' + g.slot + ' 张配图。请核对列表后确认。');
            }
            const status = await editCover(key, op === '切换' ? 'select' : 'delete', g.slot, g.id ?? item.id);
            if (status === '已变更') {
                return reply('配图已变更，请重新查看配图列表。');
            }
        }
        const items = await covers(key);
        const rows = [[['角色面板', base + name + '面板'], help]];
        if (master) {
            const actions = items.flatMap(item => [
                ...(item.active ? [] : [['使用 ' + item.slot, base + '切换' + name + '面板图' + item.slot]]),
                ['删除 ' + item.slot, base + '删除' + name + '面板图' + item.slot]
            ]);
            while (actions.length) {
                rows.push(actions.splice(0, 3));
            }
        }
        return sendRows(event, renderComponentIsHtmlToBuffer(PanelCovers, { data: { name, game, items } }), rows, name + ' · 配图 ' + items.length + '/6，当前 ' + (items.find(i => i.active)?.slot ?? '默认封面'));
    }
    catch {
        return reply('配图服务暂不可用，请稍后查看列表。');
    }
};

export { panelCover as default };
