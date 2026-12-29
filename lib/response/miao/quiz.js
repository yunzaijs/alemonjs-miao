import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { puzzleArt } from '../../model/miao/birthdayQuiz.js';
import { dishArt } from '../../model/miao/quizSpecial.js';
import { quiz as quiz$1, rules, isPrivateQuiz } from '../../model/miao/quiz.js';
import IntelCard from '../../img/views/IntelCard.js';
import QuizRank from '../../img/views/QuizRank.js';
import { periods } from '../../model/miao/quizRank.js';
import QuizCard from '../../img/views/QuizCard.js';
import { sendRows } from './libraryReply.js';
import { reportArt } from '../../model/miao/report.js';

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
        if (text.includes('情报')) {
            menu[0] = ['情报题', prefix + '情报猜角色'];
        }
        return sendRows(event, false, [menu], data);
    }
    const actions = [];
    const lines = [
        data.filter && '题库 · ' + data.filter,
        data.portrait ? '请选择「' + data.portrait + '」对应的名称。' : data.clue,
        ...data.options.map((x, i) => 'ABCDEF'[i] + ' · ' + x),
        data.feedback,
        data.hint,
        data.answer
    ].filter(Boolean);
    if (data.intel) {
        const { suggestions, rows, target } = data.intel;
        if (!data.answer) {
            const suffix = ' @' + data.id;
            actions.push(suggestions.map(n => [n, prefix + '情报作答 ' + n + suffix]), [
                ['查看进度', prefix + '情报猜角色' + suffix],
                ['揭晓', prefix + '看答案' + suffix]
            ]);
        }
        else {
            actions.push([
                ['再来一题', prefix + '情报猜角色'],
                ['四选一', prefix + '猜角色'],
                ['规则', prefix + '猜角色帮助']
            ]);
        }
        const entries = target ? [target, ...rows.filter(x => x.name !== target.name)] : rows;
        const icons = await reportArt([...entries.map(x => x.name), ...suggestions].map(name => ({ name })), data.game);
        const faces = Object.fromEntries(icons.map(x => [x.name, x.faceImg]));
        lines.push(...entries.map(x => x.name + ' · ' + x.cells.map(c => c.label + c.value + c.arrow + { same: '✓', near: '≈', different: '×', unknown: '?' }[c.state]).join(' ')));
        if (!data.answer) {
            lines.push('发送 ' + prefix + '情报作答 角色名');
        }
        return sendRows(event, renderComponentIsHtmlToBuffer(IntelCard, { data, faces }), actions, lines.join('\n'));
    }
    if (data.ranking) {
        const d = data.ranking;
        actions.push(periods.map(p => [p + '榜', prefix + '猜角色排名' + p]), menu);
        const fallback = [
            '本群猜角色' + d.period + '榜 · ' + d.range,
            '我的积分 ' + d.score + ' · 名次 ' + (d.rank || '未上榜'),
            ...d.rows.map(r => r.place + ' ' + r.label + (r.mine ? '（我）' : '') + ' ' + r.points + ' 分')
        ];
        return sendRows(event, renderComponentIsHtmlToBuffer(QuizRank, { game: data.game, data: d }), actions, fallback.join('\n'));
    }
    if (data.status === '帮助') {
        const topics = [
            ['中配题', prefix + '中配猜角色'],
            ['日配题', prefix + '日配猜角色']
        ];
        if (data.game === 'gs') {
            topics.push(['生日题', prefix + '生日猜角色'], ['猜贺图', prefix + '猜生日贺图']);
        }
        actions.push([['简单题', prefix + '猜角色简单'], ...(data.game === 'gs' ? [] : [menu[0], menu[1]]), ['情报题', prefix + '情报猜角色']], data.game === 'gs'
            ? [
                ['天赋题', '/原神天赋猜角色'],
                ['命座题', '/原神命座猜角色'],
                ['料理题', '/原神料理猜角色'],
                ['多语言', '/原神多语言猜角色']
            ]
            : [
                ['技能题', '/星铁技能猜角色'],
                ['星魂题', '/星铁星魂猜角色']
            ], topics);
        lines.push(...rules);
    }
    else if (data.answer) {
        actions.push(data.filter || data.lookup ? [['再来一题', prefix + data.mode + (data.filter ? ' ' + data.filter : '')], ...menu] : menu);
        if (data.lookup) {
            actions.push([['查看资料', prefix + data.lookup]]);
        }
    }
    else {
        const suffix = ' @' + data.id;
        const seen = data.hints?.length ?? 0;
        const controls = [];
        if (!data.portrait && (!seen || seen < (data.totalHints ?? 0))) {
            controls.push([seen ? '下一条提示' : '提示', prefix + '猜角色提示' + (seen + 1) + suffix]);
        }
        controls.push(['揭晓', prefix + '看答案' + suffix]);
        const answers = [...'ABCDEF'].slice(0, data.options.length).map((x) => [x, prefix + '答题 ' + x + suffix]);
        if (data.portrait) {
            actions.push(answers.slice(0, 3), answers.slice(3), controls);
        }
        else {
            actions.push(answers, controls);
        }
    }
    if (((data.status === '帮助' && data.game !== 'gs') || data.answer) && !isPrivateQuiz(event)) {
        const ranks = [['本群周榜', prefix + '猜角色排名周']];
        if (data.answer) {
            ranks.push(['本群月榜', prefix + '猜角色排名月']);
        }
        actions.push(ranks);
    }
    const visual = data.puzzle
        ? await puzzleArt(data.puzzle)
        : data.portrait
            ? (await reportArt([{ name: data.portrait }], 'gs'))[0]?.faceImg
            : data.dish
                ? await dishArt(data.dish).catch(() => undefined)
                : undefined;
    if (data.puzzle && !visual && !data.answer) {
        return sendRows(event, false, [
            [
                ['重试', prefix + '猜生日贺图'],
                ['揭晓', prefix + '看答案 @' + data.id]
            ]
        ], '贺图加载失败，题目仍在计时。');
    }
    const faces = data.portrait
        ? []
        : await reportArt(data.options.map(name => ({ name })), data.game);
    if (data.puzzle && !data.answer) {
        lines.unshift('贺图未能渲染，可点击提示或揭晓。');
    }
    return sendRows(event, renderComponentIsHtmlToBuffer(QuizCard, { data, visual, faces: faces.map(x => x.faceImg) }), actions, lines.join('\n'));
};

export { quiz as default };
