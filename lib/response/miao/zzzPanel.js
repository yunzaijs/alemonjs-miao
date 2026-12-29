import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { resolveAgent, estimate, slicePage, defenseScenario, fullBuffs } from '../../model/miao/zzzPanel.js';
import { openShowcase } from '../../model/miao/zzzEnka.js';
import { diskReport } from '../../model/miao/zzzDisk.js';
import { loadAgent } from '../../model/miao/zzzSkill.js';
import { targets, batchPanels } from '../../model/miao/zzzBatch.js';
import ZzzBatchCard from '../../img/views/ZzzBatchCard.js';
import ZzzPanelCard from '../../img/views/ZzzPanelCard.js';
import { sendRows } from './libraryReply.js';

var zzzPanel = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const batch = miaoRouteRules.zzzBatch.exec(e.MessageText.trim())?.groups;
    const showcase = batch?.public ? batch : miaoRouteRules.zzzShowcase.exec(e.MessageText.trim())?.groups;
    const g = batch ?? showcase ?? miaoRouteRules.zzzPanel.exec(e.MessageText.trim())?.groups;
    if (!g) {
        return;
    }
    const prefix = '/绝区零', list = ['面板列表', prefix + '面板列表'], show = ['展柜', prefix + '展柜'];
    const uid = g.uid ?? (await mhy.getUserMainUid(event.UserId, 'zzz'));
    const publicList = ['公开展柜', prefix + '公开展柜' + (uid ? ' ' + uid : '')];
    const hint = (msg) => sendRows(event, false, showcase ? [[publicList, ['社区帮助', '/喵喵社区帮助']]] : [[list, ['账号帮助', '/米游社帮助']]], msg);
    const open = Reflect.get(mhy, 'openZzzPanel');
    if (batch && !showcase && g.uid) {
        return hint('查看指定 UID 时请使用 /绝区零公开艾莲、星见雅面板 加空格和 UID。');
    }
    if (batch && showcase && g.force) {
        return hint('公开查询遵循 Enka 缓存时间，请使用公开展柜按钮。');
    }
    if (batch && targets(batch.names).length > 6) {
        return hint('一次最多指定 6 名代理人。');
    }
    if (!open && !showcase) {
        return hint('请更新 Mhy 以读取本人代理人详情。');
    }
    if (!uid) {
        return hint(showcase ? '请在 /绝区零公开展柜 后加空格和 UID。' : '请先私聊登录米游社并绑定绝区零 UID。');
    }
    const force = !!g.force || /更新|刷新/.test(g.list || '');
    const source = await (showcase ? openShowcase(uid) : open(event.UserId, uid, force)).catch(() => null);
    if (showcase && !source) {
        return hint('读取 Enka 公开展柜失败，请确认 UID 和游戏内展示设置，稍后重试。');
    }
    if (!source) {
        return hint(source === null ? '读取名单失败，请检查当前登录状态后重试。' : '请先私聊登录当前 UID 所属的米游社账号。');
    }
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    if (batch) {
        const rows = await batchPanels(source, targets(batch.names)).catch(() => null);
        if (!rows) {
            return hint('查询期间账号已变化，请重新发送。');
        }
        const found = rows.filter(x => x.id);
        if (typeof prepare === 'function' && found.length) {
            await Promise.allSettled([prepare(found, 'zzz')]);
        }
        const buttons = [];
        for (let i = 0; i < found.length; i += 3) {
            buttons.push(found.slice(i, i + 3).map(x => [x.name, prefix + (showcase ? '公开' : '') + x.name + '面板' + (showcase ? ' ' + uid : '')]));
        }
        buttons.push(showcase ? [publicList] : [list, show]);
        const png = await renderComponentIsHtmlToBuffer(ZzzBatchCard, { data: { uid, rows, isPublic: !!showcase, force } }).catch(() => false);
        if (!(await source.current())) {
            return hint('查询期间账号已变化，请重新发送。');
        }
        return sendRows(event, Promise.resolve(png), buttons, rows.map(x => x.name + ' · ' + (x.error || 'Lv.' + x.level + ' · ' + x.weapon + ' · ' + x.score)).join('\n'));
    }
    const kind = g.kind || (/展柜/.test(g.list) ? '展柜' : '面板列表');
    const selected = g.name ? resolveAgent(source.rows, g.name) : undefined;
    if (g.name && !selected) {
        return hint(showcase ? '公开展柜中没有唯一匹配的代理人，请使用展柜中的名称。' : '当前角色未找到唯一匹配的代理人，请用面板列表中的名称。');
    }
    const panel = selected ? await source.detail(selected.id).catch(() => null) : undefined;
    if (panel === null) {
        return hint(showcase ? '该公开角色资料不完整，暂时无法计算。' : '代理人详情暂不可用，请确认当前 UID 后重试。');
    }
    const agent = panel && kind.endsWith('伤害') ? await loadAgent(panel.name).catch(() => null) : null;
    const dmg = panel && kind.endsWith('伤害') ? estimate(panel, agent, kind) : { result: [], reason: '' };
    const roster = slicePage(kind === '展柜' ? source.rows.filter(x => x.chosen) : source.rows, Number(g.page), 12);
    const hits = slicePage(dmg.result, Number(g.page), 6);
    const { page, pages } = panel ? hits : roster;
    const agents = (panel ? [panel] : roster.items).map(x => ({ ...x, icon: '' }));
    const weapon = { name: panel?.weapon?.name, icon: '' };
    if (typeof prepare === 'function') {
        await Promise.allSettled([prepare(agents, 'zzz'), ...(weapon.name ? [prepare([weapon], 'wEngine')] : [])]);
    }
    const base = prefix + (showcase ? '公开' : '') + (panel?.name ?? '');
    const suffix = showcase ? ' ' + uid : '';
    const nav = panel
        ? [
            [
                ['面板', base + '面板' + suffix],
                ['驱动盘', base + '驱动盘' + suffix],
                ['伤害', base + '伤害' + suffix]
            ],
            showcase ? [publicList, ['技能', prefix + panel.name + '技能']] : [list, ['刷新', base + '面板刷新'], ['技能', base + '技能']]
        ]
        : showcase
            ? [[publicList]]
            : [[list, show, ['刷新名单', prefix + '更新面板']]];
    if (!panel) {
        for (let i = 0; i < agents.length; i += 4) {
            nav.push(agents.slice(i, i + 4).map(a => [a.name, base + a.name + '面板' + suffix]));
        }
    }
    if (panel) {
        const tools = [['驱动盘评分', base + '评分' + suffix]];
        if (['1191', '1091'].includes(panel.id)) {
            tools.push(['满层伤害', base + '满层伤害' + suffix]);
        }
        nav.push(tools);
    }
    if (panel && kind.endsWith('伤害')) {
        nav.push([
            ['基础', base + '伤害' + suffix],
            ['弱点', base + '弱点伤害' + suffix],
            ['弱点失衡', base + '失衡伤害' + suffix]
        ]);
    }
    const turn = [];
    if (page > 1) {
        turn.push(['上一页', base + kind + suffix + ' 第' + (page - 1) + '页']);
    }
    if (page < pages) {
        turn.push(['下一页', base + kind + suffix + ' 第' + (page + 1) + '页']);
    }
    if (turn.length) {
        nav.push(turn);
    }
    const title = panel ? panel.name + ' · ' + kind : kind;
    const data = {
        scores: panel && kind.endsWith('评分') ? diskReport(panel) : undefined,
        isPublic: !!showcase,
        uid,
        title,
        kind,
        page,
        pages,
        agents,
        panel,
        weaponIcon: weapon.icon,
        hits: hits.items,
        note: [
            panel && dmg.result.length ? defenseScenario(panel, kind).info : '',
            panel && kind === '满层伤害' && dmg.result.length ? fullBuffs(panel)?.info : '',
            dmg.reason
        ]
            .filter(Boolean)
            .join(' · '),
        version: agent?.version ?? ''
    };
    const image = await renderComponentIsHtmlToBuffer(ZzzPanelCard, { data }).catch(() => false);
    if (!(await source.current())) {
        return hint('查询期间账号已变化，请重新发送。');
    }
    return sendRows(event, Promise.resolve(image), nav, [
        showcase ? 'Enka 公开估算 · UID ' + uid + ' · ' + title : title,
        data.note,
        ...(data.scores?.rows.map(x => x.slot + ' 号位 ' + (x.score?.score.toFixed(1) ?? '暂无评分')) ?? []),
        ...(panel ? panel.properties.map(x => x.name + ' ' + x.value) : agents.map(x => x.name + ' Lv.' + x.level)),
        ...hits.items.map(x => x.title + ' ' + x.label + ' 期望 ' + x.mean)
    ]
        .filter(Boolean)
        .join('\n'));
};

export { zzzPanel as default };
