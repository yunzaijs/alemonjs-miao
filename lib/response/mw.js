import { isStarRailCharacterQuery } from '../constants/mihoyo.js';
import { resolveGame } from 'alemonjs-mhy';

var mw = (e) => {
    const text = e.MessageText ?? '';
    const game = isStarRailCharacterQuery(text) ? 'sr' : resolveGame(text);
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
