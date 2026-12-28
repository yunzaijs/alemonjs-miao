import { resolveGame } from 'alemonjs-mhy';

var mw = (e) => {
    e.MessageText = e.MessageText ?? '';
    const text = e.MessageText ?? '';
    logger.debug('[miao:mw] 收到消息', {
        userId: e.UserId,
        text,
        eventName: e.name
    });
    e.MessageText ??= '';
    const game = resolveGame(text);
    logger.debug('[miao:mw] 解析游戏', { game, text });
    if (!Object.hasOwn(e, 'miao')) {
        Object.defineProperty(e, 'miao', {
            value: { game },
            writable: false,
            configurable: false,
            enumerable: true
        });
    }
    return true;
};

export { mw as default };
