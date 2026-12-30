import { Format, useMessage } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
export function libraryReply(event: Parameters<typeof useMessage>[0], image: Promise<Buffer | boolean> | false, buttons: [string, string][], fallback: string) {
  return sendRows(event, image, [buttons], fallback);
}
// UID 由 Mhy 管理。未绑定时只提供查询与帮助，避免自动发送需要玩家填写的绑定命令。
export function missingUidReply(event: Parameters<typeof useMessage>[0], game: 'gs' | 'sr', context: 'profile' | 'backup' | 'gacha' | 'rank') {
  const base = game === 'sr' ? '/星铁' : '/原神';
  const hint = {
    profile: '临时查询公开展示柜可发送\n' + base + '面板 <UID>',
    backup: '绑定后请私聊管理面板备份。',
    gacha: '绑定后请仅在私聊发送完整的抽卡记录链接。',
    rank: '绑定后请回到群里重新提交排名。'
  };
  const help: [string, string] = context === 'rank' ? ['社区帮助', '/喵喵社区帮助'] : ['面板帮助', '/喵喵面板帮助'];

  return libraryReply(
    event,
    false,
    [['账号中心', '/米游社帮助'], ['我的UID', base + 'uid'], help],
    ['尚未绑定' + (game === 'sr' ? '星铁' : '原神') + ' UID', '请私聊发送以下指令，替换为游戏内的数字。', base + '绑定uid <UID>', '', hint[context]].join('\n')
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

  if (Buffer.isBuffer(value) && value.length) {
    format.addImage(value);
  } else {
    format.addText(fallback);
  }
  const group = Format.createButtonGroup();

  // 仅旧版 Mhy 缺少 sendMihoyoCard 时使用，双字按钮每行三项，长标签每行两项。
  const buttons = rows.flat();
  const short = buttons.every(([label]) => Array.from(label).length <= 2);
  const columns = Math.max(short ? 3 : 2, Math.ceil(buttons.length / 5));
  const limit = Math.min(4, Math.floor(8 / columns));

  buttons.forEach(([label, cmd], index) => {
    if (index % columns === 0) {
      group.addRow();
    }
    const link = cmd.startsWith('https://');
    const text = Array.from(label.replace(/\s+/gu, '')).slice(0, limit).join('');

    group.addButton(text, cmd, { type: link ? 'link' : 'command', autoEnter: !link, style: 'blue', rawData: {} });
  });
  if (buttons.length) {
    format.addButtonGroup(group);
  }

  return message.send({ format });
}

export function previewReply(
  event: Parameters<typeof useMessage>[0],
  image: Promise<Buffer | boolean>,
  rows: [string, string][][],
  fallback: string,
  safe: [string, string][][]
) {
  const preview = Reflect.get(mhy, 'sendMihoyoPreview');

  if (typeof preview === 'function') {
    return preview(event, image, rows, fallback, safe);
  }

  // 旧版发送层无法切换失败键盘，因此只挂载无副作用入口。
  return sendRows(event, image, safe, fallback);
}

export function standingActions(prefix: string, joined: boolean): [string, string][] {
  const row: [string, string][] = [
    ['刷新', prefix + '排名'],
    [joined ? '更新成绩' : '提交成绩', prefix + '提交排名']
  ];

  if (joined) {
    row.push(['退出排名', prefix + '退出排名']);
  }

  return row;
}
