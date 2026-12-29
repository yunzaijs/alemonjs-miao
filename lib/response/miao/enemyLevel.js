import { createEvent } from 'alemonjs';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { validLevel, enemyPreference } from '../../model/miao/enemyLevel.js';
import { libraryReply } from './libraryReply.js';

var enemyLevel = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const op = miaoRouteRules.enemyLevel.exec(e.MessageText?.trim() ?? '')?.groups?.value ?? '';
    const buttons = [
        ['90 级', '/原神敌人等级90'],
        ['103 级', '/原神敌人等级103'],
        ['恢复默认', '/原神敌人等级重置'],
        ['面板帮助', '/喵喵面板帮助']
    ];
    if (/^\d+$/.test(op) && !validLevel(Number(op))) {
        return libraryReply(event, false, buttons, '请填写 1 至 999 的整数等级。');
    }
    const level = await enemyPreference(event, op).catch(() => undefined);
    return libraryReply(event, false, buttons, level
        ? '原神 · ' + (op ? '已设置' : '当前') + '目标敌人等级 Lv.' + level + '\n仅用于你的伤害、换装、武器对比和快照估算。'
        : '暂时无法读写敌人等级，请稍后重试。');
};

export { enemyLevel as default };
