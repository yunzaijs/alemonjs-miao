import { useMessage, Format } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';

function libraryReply(event, image, buttons, fallback) {
    return sendRows(event, image, [buttons], fallback);
}
async function sendRows(event, image, rows, fallback) {
    const send = Reflect.get(mhy, 'sendMihoyoCard');
    if (typeof send === 'function') {
        return send(event, image, rows, fallback);
    }
    const [message] = useMessage(event);
    const format = Format.create();
    const value = await Promise.resolve(image).catch(() => false);
    if (Buffer.isBuffer(value)) {
        format.addImage(value);
    }
    else {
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

export { libraryReply, sendRows };
