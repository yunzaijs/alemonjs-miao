import { Format, useMessage } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
export async function libraryReply(
  event: Parameters<typeof useMessage>[0],
  image: Promise<Buffer | boolean> | false,
  buttons: [string, string][],
  fallback: string
) {
  // 兼容尚未导出图片键盘适配器的旧版 Mhy。
  const send = Reflect.get(mhy, 'sendMihoyoCard');

  if (typeof send === 'function') {
    return send(event, image, [buttons], fallback);
  }
  const [message] = useMessage(event);
  const format = Format.create();
  const value = await image;

  if (Buffer.isBuffer(value)) {
    format.addImage(value);
  } else {
    format.addText(fallback);
  }
  const group = Format.createButtonGroup();

  group.addRow();
  for (const [label, cmd] of buttons) {
    group.addButton(label, cmd, { type: 'command', autoEnter: true, style: 'blue', rawData: {} });
  }
  format.addButtonGroup(group);

  return message.send({ format });
}
