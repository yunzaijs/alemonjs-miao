import { useMessage, Format } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';

function libraryReply(event, image, buttons, fallback) {
    return sendRows(event, image, [buttons], fallback);
}
function missingUidReply(event, game, context) {
    const base = game === 'sr' ? '/星铁' : '/原神';
    const hint = {
        profile: '也可发送 ' + base + '面板 <UID> 查询公开展示柜。',
        backup: '绑定后请私聊管理面板备份。',
        gacha: '绑定后请仅在私聊发送完整的抽卡记录链接。',
        rank: '绑定后请回到群里重新提交排名。'
    };
    const help = context === 'rank' ? ['社区帮助', '/喵喵社区帮助'] : ['面板帮助', '/喵喵面板帮助'];
    return libraryReply(event, false, [['账号中心', '/米游社帮助'], ['我的UID', base + 'uid'], help], '请私聊发送 ' + base + '绑定uid <UID>，将 <UID> 替换成游戏内的数字。' + hint[context]);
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
    const buttons = rows.flat();
    const columns = Math.max(2, Math.ceil(buttons.length / 5));
    const limit = Math.min(4, Math.floor(10 / columns));
    buttons.forEach(([label, cmd], index) => {
        if (index % columns === 0) {
            group.addRow();
        }
        const link = cmd.startsWith('https://');
        const text = Array.from(label.replace(/\s+/gu, '')).slice(0, limit).join('');
        group.addButton(text, cmd, { type: link ? 'link' : 'command', autoEnter: !link, style: 'blue', rawData: {} });
    });
    format.addButtonGroup(group);
    return message.send({ format, ...(event?.Platform === 'qq-bot' ? { strategy: 'strict' } : {}) });
}

export { libraryReply, missingUidReply, sendRows };
