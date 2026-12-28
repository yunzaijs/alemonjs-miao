import { Format, useMessage } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
export function libraryReply(event: Parameters<typeof useMessage>[0], image: Promise<Buffer | boolean> | false, buttons: [string, string][], fallback: string) {
  return sendRows(event, image, [buttons], fallback);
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
