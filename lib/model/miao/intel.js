import { srArtName, srTableName } from './srNames.js';
import { randomInt } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { firstPool } from './poolData.js';
import { SR_CHARACTER_DATA } from '../../assets/sr/character/index.js';
import { characterTable } from './library.js';
import { findAliases, customAliases, scopeKey } from './roleAlias.js';
import { finishQuiz } from './quizRank.js';

const limit = 8;
const cache = {};
const labels = { gs: ['性别', '地区', '所属', '元素', '武器', '星级', '首UP', '生日'], sr: ['属性', '命途', '阵营', '星级', '首UP'] };
const clean = (v) => (v && !/^[-—/\s]+$|^未知$/.test(v) ? v : '');
function profiles(game) {
    const versions = firstPool(game);
    return (cache[game] ??= characterTable(game).map(x => {
        const base = [x.star ? x.star + '星' : '', versions[game === 'sr' ? srArtName(x.name) : x.name] || ''];
        const sr = game === 'sr' ? SR_CHARACTER_DATA[x.name] : undefined;
        const values = game === 'gs'
            ? [x.features?.gender, x.features?.region, x.tags[2], x.tags[0] === 'multi' ? '多元素' : x.tags[0], x.tags[1], ...base, x.birth]
            : [x.tags[0], x.tags[1], clean(sr?.affiliation) || sr?.allegiance, ...base];
        return { name: x.name, values: values.map(clean) };
    }));
}
function compareIntel(label, value, answer) {
    const cell = { label, value: value || '—', state: 'unknown', arrow: '' };
    if (!value || !answer) {
        return cell;
    }
    if (value === answer) {
        return { ...cell, state: 'same' };
    }
    cell.state = 'different';
    if (label === '生日' || label === '首UP') {
        const [a, b] = value.split(/[.-]/).map(Number);
        const [c, d] = answer.split(/[.-]/).map(Number);
        const gap = Math.abs(a - c);
        if (gap <= 1 || (label === '生日' && gap === 11)) {
            cell.state = 'near';
        }
        cell.arrow = c > a || (c === a && d > b) ? '↑' : '↓';
    }
    return cell;
}
function evaluate(game, guess, target) {
    return { name: guess.name, cells: labels[game].map((label, i) => compareIntel(label, guess.values[i], target.values[i])) };
}
function intelView(game, round, ended) {
    const table = profiles(game);
    const role = (name) => table.find(x => x.name === name);
    const target = role(round.solution);
    const rows = round.guesses.map(n => evaluate(game, role(n), target));
    const possible = ended
        ? []
        : table.filter(x => !round.guesses.includes(x.name) &&
            rows.every(row => row.cells.every((cell, i) => {
                const other = compareIntel(cell.label, role(row.name).values[i], x.values[i]);
                return cell.state === 'unknown' || (cell.state === other.state && cell.arrow === other.arrow);
            })));
    const remaining = possible.length;
    const suggestions = [];
    while (suggestions.length < 4 && possible.length) {
        suggestions.push(possible.splice(randomInt(possible.length), 1)[0].name);
    }
    return { rows, remaining, suggestions, limit, target: ended ? evaluate(game, target, target) : undefined };
}
const replaceRound = `if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
local ttl=redis.call('PTTL',KEYS[1])
if ttl<=0 then return 0 end
redis.call('SET',KEYS[1],ARGV[2],'PX',ttl)
return 1`;
async function playIntel(e, key, raw, round, game, mode, term, seconds, privateChat) {
    const reveal = mode === '看答案' || mode === '结束猜角色';
    if (reveal && round.owner !== e.UserId && !e.IsMaster) {
        return '仅出题人或机器人主人可以提前揭晓。';
    }
    if (mode === '答题' || mode.startsWith('猜角色提示')) {
        return '当前是情报题，请发送情报作答加角色名。';
    }
    let win = false;
    if (mode === '情报作答') {
        if (!term) {
            return '请在情报作答后填写角色名。';
        }
        const table = profiles(game);
        const matched = table.find(x => x.name === (game === 'sr' ? srTableName(term) : term))?.name ??
            findAliases(term, game, [])[0]?.name ??
            findAliases(term, game, await customAliases(scopeKey(e.Platform, e.Target?.BotId ?? e.BotId ?? '')).catch(() => []))[0]?.name;
        const name = matched && game === 'sr' ? srTableName(matched) : matched;
        if (!name || !table.some(x => x.name === name)) {
            return '没有找到这个角色，请使用完整角色名。';
        }
        if (round.guesses.includes(name)) {
            return '已经猜过该角色，请换一个。';
        }
        round.guesses.push(name);
        win = name === round.solution;
    }
    const ended = win || reveal || round.guesses.length >= limit;
    const points = win && !privateChat ? 1 : 0;
    const stale = '题目进度已变化，请重新查看情报。';
    if (ended) {
        if (!(await finishQuiz(key, raw, e.UserId, points))) {
            return stale;
        }
    }
    else if (mode === '情报作答' && !(await getIoRedis().eval(replaceRound, 1, key, raw, JSON.stringify(round)))) {
        return stale;
    }
    const clue = win ? '推理成功' + (points ? ' · 本题 +1 分' : '') : reveal ? '已提前揭晓' : ended ? '机会已用完' : '根据每轮对比推断隐藏角色';
    return {
        game,
        id: round.id,
        options: [],
        seconds,
        clue,
        status: win ? '答对了' : ended ? '答案' : '推理中',
        mode: round.mode,
        answer: ended ? round.solution : undefined,
        intel: intelView(game, round, ended)
    };
}

export { compareIntel, intelView, playIntel, profiles };
