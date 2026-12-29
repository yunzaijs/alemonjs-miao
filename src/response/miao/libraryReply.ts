import { Format, useMessage } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
export function libraryReply(event: Parameters<typeof useMessage>[0], image: Promise<Buffer | boolean> | false, buttons: [string, string][], fallback: string) {
  return sendRows(event, image, [buttons], fallback);
}
// UID 由 Mhy 管理。未绑定时只提供查询与帮助，避免自动发送需要玩家填写的绑定命令。
export function missingUidReply(event: Parameters<typeof useMessage>[0], game: 'gs' | 'sr', context: 'profile' | 'backup' | 'gacha' | 'rank') {
  const base = game === 'sr' ? '/星铁' : '/原神';
  const hint = {
    profile: '也可发送 ' + base + '面板 <UID> 查询公开展示柜。',
    backup: '绑定后请私聊管理面板备份。',
    gacha: '绑定后请仅在私聊发送完整的抽卡记录链接。',
    rank: '绑定后请回到群里重新提交排名。'
  };
  const help: [string, string] = context === 'rank' ? ['社区帮助', '/喵喵社区帮助'] : ['面板帮助', '/喵喵面板帮助'];

  return libraryReply(
    event,
    false,
    [['账号中心', '/米游社帮助'], ['我的UID', base + 'uid'], help],
    '请私聊发送 ' + base + '绑定uid <UID>，将 <UID> 替换成游戏内的数字。' + hint[context]
  );
}

export async function sendRows(
  event: Parameters<typeof useMessage>[0],
  image: Promise<Buffer | boolean> | false,
  rows: [string, string][][],
  fallback: string
) {
  // 兼容尚未导出图片键盘适配器的旧版 Mhy。
  const send = Reflect.get(mhy, 'sendMihoyoCard');

  if (typeof send === 'function') {
    return send(event, image, rows, fallback);
  }
  const [message] = useMessage(event);
  const format = Format.create();
  const value = await Promise.resolve(image).catch(() => false);

  if (Buffer.isBuffer(value)) {
    format.addImage(value);
  } else {
    format.addText(fallback);
  }
  const group = Format.createButtonGroup();

  for (const buttons of rows) {
    group.addRow();
    for (const [label, cmd] of buttons) {
      const link = cmd.startsWith('https://');

      group.addButton(label, cmd, { type: link ? 'link' : 'command', autoEnter: !link, style: 'blue', rawData: {} });
    }
  }
  format.addButtonGroup(group);

  return message.send({ format });
}
