import { createEvent } from 'alemonjs';
import { teamRoster } from '../../model/miao/teamTraining.js';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { getAbyssTeams } from '../../model/miao/lelaerApi.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { laneTeams, matchTeams } from '../../model/miao/abyssTeams.js';
import { reportPage, reportArt } from '../../model/miao/report.js';
import AbyssTeamsCard, { TeamLaneCard } from '../../img/views/AbyssTeamsCard.js';
import { libraryReply, sendRows } from './libraryReply.js';

var abyssTeams = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const personal = e.MessageText?.includes('我的') ?? false;
    const hard = /幽境|危战/.test(e.MessageText);
    const name = hard ? '幽境危战' : '深渊';
    const parts = miaoRouteRules.teamLane.exec(e.MessageText)?.groups;
    const names = hard ? ['第一路', '第二路', '第三路'] : ['上半', '下半'];
    const key = parts?.lane ?? parts?.half;
    const index = key ? names.findIndex((s, i) => s.includes(key) || String(i + 1) === key) : -1;
    const label = names[index] ?? '';
    const mode = personal ? '我的' : '';
    const laneButtons = names.filter(s => s !== label).map(s => [s, '/原神' + mode + name + s + '配队']);
    const general = ['热门配队', '/原神' + name + '配队'];
    const buttons = [
        personal ? general : ['我的配队', '/原神我的' + name + '配队'],
        ['使用率', '/原神' + name + '使用率'],
        ['社区帮助', '/喵喵社区帮助']
    ];
    let roster;
    if (personal) {
        const result = await teamRoster(event.UserId, e.MessageText.includes('刷新')).catch(() => '暂时无法读取角色养成数据。');
        if (typeof result === 'string' || !result.length) {
            return libraryReply(event, false, [general, ['登录教程', '/米游社ck帮助']], typeof result === 'string' ? result : '暂未读取到角色列表，请检查登录状态和角色展示设置。');
        }
        roster = result;
        buttons.splice(1, 0, ['刷新练度', '/原神刷新我的' + name + '配队']);
    }
    const { teams, version, difficulty } = await getAbyssTeams(hard);
    if (label) {
        const lanes = hard ? ['up', 'mid', 'down'] : ['up', 'down'];
        const candidates = laneTeams(teams, lanes[index], roster);
        const all = ['完整方案', '/原神' + mode + name + '配队'];
        if (!candidates.length) {
            return libraryReply(event, false, [all, ...laneButtons], '该路暂无可识别的完整四人队伍。');
        }
        const size = 6;
        const page = reportPage(e.MessageText.replace('刷新我的', '我的'), candidates, size);
        const people = page.items.flatMap(t => t.members);
        const faces = await reportArt([...new Map(people.map(r => [r.name, r])).values()]);
        const icons = Object.fromEntries(faces.map(r => [r.name, r.faceImg]));
        const title = (hard ? '幽境' : '深渊') + label + '配队';
        const tag = hard ? (difficulty ?? '幽境危战') : '深境螺旋 · 第十二层';
        const data = { title, tag, personal, icons, teams: page.items, caption: page.label, version, offset: (page.page - 1) * size };
        const toggle = [personal ? '热门配队' : '我的配队', '/原神' + (personal ? '' : '我的') + name + label + '配队'];
        const navigation = [...page.buttons, toggle];
        if (personal) {
            navigation.push(['刷新练度', '/原神刷新我的' + name + label + '配队']);
        }
        const text = [title, page.label, ...page.items.map(t => t.members.map(r => r.name).join(' / ') + ' · ' + t.count + ' 次')].join('\n');
        return sendRows(event, renderComponentIsHtmlToBuffer(TeamLaneCard, { data }), [navigation, [all, ...laneButtons]], text);
    }
    const pairs = matchTeams(teams, roster, hard);
    if (!pairs.length) {
        return sendRows(event, false, [buttons, laneButtons], hard ? '暂无有效的幽境三路组合，请稍后再试。' : '暂无有效的深渊上下半组合，请稍后再试。');
    }
    const roles = pairs.flatMap(p => [...p.top.members, ...(p.middle?.members ?? []), ...p.bottom.members]);
    const faces = await reportArt([...new Map(roles.map(r => [r.name, r])).values()]);
    const icons = Object.fromEntries(faces.map(r => [r.name, r.faceImg]));
    return sendRows(event, renderComponentIsHtmlToBuffer(AbyssTeamsCard, { data: { pairs, personal, icons, version, hard, difficulty } }), [buttons, laneButtons], [
        name + ' · 配队参考' + (personal ? (pairs[0].top.trained ? ' · 已按原始天赋和等级匹配' : ' · 天赋或等级不全，按已知等级匹配') : ''),
        ...pairs.flatMap((p, i) => ['方案 ' + (i + 1), ...[p.top, p.middle, p.bottom].flatMap(t => (t ? [t.members.map(r => r.name).join(' / ')] : []))])
    ].join('\n'));
};

export { abyssTeams as default };
