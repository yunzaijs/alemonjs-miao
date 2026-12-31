import { issueConfirmation, consumeConfirmation } from '@src/model/miao/confirmation';
import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { attachment, coverKey, covers, editCover } from '@src/model/miao/panelCover';
import PanelCovers from '@src/img/views/PanelCovers';
import { libraryReply, previewReply } from './libraryReply';
type Button = [string, string];
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const g = miaoRouteRules.panelCover.exec(e.MessageText.trim())?.groups;

  if (!g) {
    return;
  }
  const name = g.role,
    op = g.op,
    game = g.scope === '星铁' ? 'sr' : 'gs';
  const key = coverKey(event, game, name);
  const base = '/' + g.scope;
  const list: Button = ['配图列表', base + name + '面板图列表'];
  const help: Button = ['面板帮助', '/喵喵面板帮助'];
  const reply = (text: string) => libraryReply(event, false, [list, help], text);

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
    } else if (op && op !== '管理') {
      const purpose = JSON.stringify(['cover', key, g.slot]);
      const claimed = op === '确认删除' || op === '取消删除' ? await consumeConfirmation(event, purpose, g.id) : g.id;

      if (op === '取消删除') {
        return reply(claimed ? '已取消删除配图。' : '确认已失效。');
      }
      if (op === '确认删除' && !claimed) {
        return reply('确认已失效，请重新选择配图。');
      }
      const item = (await covers(key)).find(i => i.slot === g.slot);

      if (!item || (claimed && claimed !== item.id)) {
        return reply('配图已变更或编号不存在，请重新查看列表。');
      }
      if (op === '删除') {
        const code = await issueConfirmation(event, purpose, item.id, 8);

        return libraryReply(
          event,
          false,
          [
            ['确认删除', base + '确认删除' + name + '面板图' + g.slot + ' ' + code],
            ['取消', base + '取消删除' + name + '面板图' + g.slot + ' ' + code]
          ],
          '将删除' + name + '的第 ' + g.slot + ' 张配图。请在 60 秒内确认。'
        );
      }
      const status = await editCover(key, op === '切换' ? 'select' : 'delete', g.slot, claimed ?? item.id);

      if (status === '已变更') {
        return reply('配图已变更，请重新查看配图列表。');
      }
    }
    const items = await covers(key);
    const rows: Button[][] = [[['角色面板', base + name + '面板'], help]];

    if (master) {
      const manage = op === '管理';
      const choices: Button[] = items
        .filter(x => manage || !x.active)
        .map(x => [(manage ? '删' : '图') + x.slot, base + (manage ? '删除' : '切换') + name + '面板图' + x.slot + ' ' + x.id]);

      rows.unshift(choices.slice(0, 3), choices.slice(3));
      rows.push(manage ? [list] : [['管理', base + '管理' + name + '面板图']]);
    }

    return previewReply(
      event,
      render(PanelCovers, { data: { name, game, items, manage: op === '管理' } }),
      rows,
      name + ' · 配图 ' + items.length + '/6，当前 ' + (items.find(i => i.active)?.slot ?? '默认封面') + '\n预览失败，请重新查看。',
      [[['重试', op === '管理' ? base + '管理' + name + '面板图' : list[1]], help]]
    );
  } catch {
    return reply('配图服务暂不可用，请稍后查看列表。');
  }
};
