import { ResultCode } from 'alemonjs';
import { createEvent, type EventsEnum, Format, useMessage } from 'alemonjs';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { coverKey } from '@src/model/miao/panelCover';
import { readArt, reviewArt, submitArt } from '@src/model/miao/gallery';
import { libraryReply, previewReply } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const [, game, op, name, id] = miaoRouteRules.gallery.exec(e.MessageText) ?? [];
  const key = coverKey(event, game === '原神' ? 'gs' : 'sr', name).replace(':panel-cover:', ':gallery:');
  const base = '/喵喵' + game;
  const master = event.IsMaster === true;
  const reply = (text: string) => libraryReply(event, false, [['帮助', '/喵喵帮助']], text);

  if (!key) {
    return reply('请确认角色名和平台身份。');
  }
  if (op !== '角色图' && !event.name.startsWith('private.')) {
    return reply('投稿、审核与原图下载请使用私聊。');
  }
  if (!['角色图', '授权投稿', '撤回投稿', '查看原图'].includes(op) && !master) {
    return reply('仅机器人主人可审核或下架投稿。');
  }
  try {
    if (op === '授权投稿') {
      const images = 'MessageMedia' in event ? event.MessageMedia?.filter(x => x.Type === 'image') : undefined;

      if (images?.length !== 1 || !images[0].Url || id) {
        return reply('仅提交你有权公开分享的图片。授权投稿即允许审核通过后公开展示和下载原文件，含文件元数据。请先移除隐私信息，限 2 MB。');
      }

      return reply(await submitArt(key, event.UserId, images[0].Url));
    }
    const pending = op === '审核投稿';

    if (pending || op === '角色图' || op === '查看原图') {
      const item = await readArt(key, pending);

      if (!item || (id && item.id !== id)) {
        return reply(pending ? '没有待审图片。' : '暂无已授权的公开图片。');
      }
      if (op === '查看原图') {
        const [message] = useMessage(event);
        const result = await message.send({ format: Format.create().addAttachment('base64://' + item.bytes, { filename: item.id + '.' + item.type }) });

        if (!result?.length || result.some(item => item.code !== ResultCode.Ok)) {
          return reply('原图附件发送失败。');
        }

        return libraryReply(
          event,
          false,
          [
            ['角色图', base + '角色图 ' + name],
            ['帮助', '/喵喵帮助']
          ],
          '已提交「' + name + '」的原图附件。'
        );
      }
      const suffix = ' ' + name + ' ' + item.id;
      const buttons: [string, string][] = pending
        ? [
            ['通过', base + '通过投稿' + suffix],
            ['拒绝', base + '拒绝投稿' + suffix]
          ]
        : [['查看原图', base + '查看原图' + suffix]];

      if (master && !pending && event.name.startsWith('private.')) {
        buttons.push(['下架', base + '下架投稿' + suffix]);
      }

      return previewReply(
        event,
        Promise.resolve(Buffer.from(item.bytes, 'base64')),
        [buttons],
        name + ' · 投稿 ' + item.id + '\n预览未送达，请重新查看图片。',
        [
          [
            ['重新预览', base + (pending ? '审核投稿' : '角色图') + suffix],
            ['帮助', '/喵喵帮助']
          ]
        ]
      );
    }
    if (!id) {
      return reply('请提供投稿时返回的编号。');
    }

    return reply((await reviewArt(key, op, event.UserId, id, master)) ? '已完成' + op + '。' : '投稿已变更或无权操作。');
  } catch {
    return reply('图片服务暂不可用，请核对附件来源、格式和大小。');
  }
};
