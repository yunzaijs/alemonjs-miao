import { useMessage, Format } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';

async function libraryReply(event, image, buttons, fallback) {
    const send = Reflect.get(mhy, 'sendMihoyoCard');
    if (typeof send === 'function') {
        return send(event, image, [buttons], fallback);
    }
    const [message] = useMessage(event);
    const format = Format.create();
    const value = await image;
    if (Buffer.isBuffer(value)) {
        format.addImage(value);
    }
    else {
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

export { libraryReply };
