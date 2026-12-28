import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { quiz as quiz$1, rules } from '../../model/miao/quiz.js';
import QuizCard from '../../img/views/QuizCard.js';
import { sendRows } from './libraryReply.js';

var quiz = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const text = (e.MessageText ?? '').trim();
    const prefix = text.slice(1).startsWith('星铁') ? '/星铁' : '/原神';
    const data = await quiz$1(event, text).catch(() => '题库或会话暂不可用，请稍后重试。');
    const menu = [
        ['普通题', prefix + '猜角色'],
        ['困难题', prefix + '猜角色困难'],
        ['规则', prefix + '猜角色帮助']
    ];
    if (typeof data === 'string') {
        return sendRows(event, false, [menu], data);
    }
    const actions = [];
    const lines = [data.clue, ...data.options.map((x, i) => 'ABCD'[i] + ' · ' + x), data.hint, data.answer].filter(Boolean);
    if (data.status === '帮助') {
        actions.push(menu.slice(0, 2), [
            ['天赋题', '/原神天赋猜角色'],
            ['命座题', '/原神命座猜角色'],
            ['技能题', '/星铁技能猜角色'],
            ['星魂题', '/星铁星魂猜角色']
        ]);
        lines.push(...rules);
    }
    else if (data.answer) {
        actions.push(menu);
    }
    else {
        const suffix = ' @' + data.id;
        actions.push([...'ABCD'].map(x => [x, prefix + '答题 ' + x + suffix]), [
            ['提示', prefix + '猜角色提示' + suffix],
            ['揭晓', prefix + '看答案' + suffix]
        ]);
    }
    return sendRows(event, renderComponentIsHtmlToBuffer(QuizCard, { data }), actions, lines.join('\n'));
};

export { quiz as default };
