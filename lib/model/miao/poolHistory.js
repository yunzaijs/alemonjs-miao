import { miaoRouteRules } from '../../constants/mihoyo.js';
import { poolRecords, poolFields, instant, poolName } from './poolData.js';
import { equipmentNames } from './equipmentAlias.js';
import { findAliases } from './roleAlias.js';
import { srArtName } from './srNames.js';
import { reportPage } from './report.js';

const fold = (x) => x.normalize('NFKC').replace(/[•・]/g, '·').replace(/\s/g, '').toLowerCase();
function resolveItem(game, term, custom) {
    const names = new Set(poolRecords(game).flatMap(r => poolFields.flatMap(k => r[k])));
    const match = (input) => [...names].find(x => fold(x) === fold(input));
    const exact = match(poolName(game, term));
    if (exact) {
        return [exact];
    }
    const role = findAliases(term, game, custom)[0]?.name ?? term;
    const items = [game === 'sr' ? srArtName(role) : role, ...equipmentNames(game, term, '', custom)];
    return [...new Set(items.map(match).filter((v) => !!v))];
}
function historyStatus(rows, now = Date.now()) {
    const opened = rows.filter(r => instant(r.from) <= now);
    if (!opened.length) {
        return '尚无已开启记录';
    }
    const end = Math.max(...opened.map(r => instant(r.to)));
    if (end >= now) {
        return '按档案日期 · 仍在开放期';
    }
    return '距最近收录结束 ' + Math.floor((now - end) / 86400000) + ' 天';
}
function poolHistory(text, custom = []) {
    const args = miaoRouteRules.poolHistory.exec(text)?.groups;
    if (!args) {
        throw Error('无效卡池查询');
    }
    const game = args.game === '星铁' || args.source === '星铁' || args.sr !== undefined ? 'sr' : 'gs';
    const prefix = game === 'gs' ? '/原神' : '/星铁';
    const all = poolRecords(game);
    const term = (args.term ?? args.sr ?? '').trim();
    const help = args.action === '卡池帮助';
    const matches = term && !help ? resolveItem(game, term, custom) : [];
    const item = matches.length === 1 ? matches[0] : '';
    const version = args.version ?? '';
    const half = args.half ?? '';
    const full = !!version || args.action === '卡池详情' || args.action === '卡池详细';
    const rows = all.filter(row => !help && (!version || row.version === version) && (!half || row.half === half) && (!term || poolFields.some(k => row[k].includes(item))));
    const result = reportPage('/' + text.slice(1), rows, full ? 2 : 5);
    const fields = (row) => poolFields.filter(key => row[key].length && (full || (item ? row[key].includes(item) : key.endsWith('5'))));
    const shown = result.items.map(row => ({
        row,
        groups: fields(row).map(key => ({
            key,
            label: (key.startsWith('char') ? '角色' : game === 'gs' ? '武器' : '光锥') + ' ' + key.slice(-1) + '★',
            names: row[key]
        }))
    }));
    const status = item ? historyStatus(rows) : !full && !term ? '五星速览 · 选择版本查看完整名单' : '';
    const title = help ? '卡池查询帮助' : (version ? version + half : item || term) + (full ? '卡池详情' : '卡池历史');
    const scope = all.at(-1).version + ' 至 ' + all[0].version;
    const hint = matches.length > 1 ? '别名匹配多个条目，请写全名。' + matches.join('、') : term ? '未收录该名称，请尝试角色或装备全名。' : '档案中没有这个版本或半期。';
    const intro = [
        prefix + '卡池历史',
        prefix + (game === 'gs' ? '6.7上半' : '4.1下半') + '卡池',
        prefix + (game === 'gs' ? '胡桃' : '卡芙卡') + '卡池历史',
        prefix + (game === 'gs' ? '护摩之杖' : '只需等待') + '卡池详情'
    ];
    const actions = [];
    if (result.buttons.length) {
        actions.push(result.buttons);
    }
    if (item) {
        actions.push([[full ? '精简记录' : '完整卡池', prefix + item + (full ? '卡池历史' : '卡池详情')]]);
    }
    if (version) {
        const halves = [...new Set(all.filter(r => r.version === version).map(r => r.half))].reverse();
        if (halves.length) {
            actions.push([['全期', prefix + version + '卡池'], ...halves.map((h) => [h, prefix + version + h + '卡池'])]);
        }
    }
    if (!term && !version && shown.length) {
        const versions = [...new Set(shown.map(x => x.row.version))];
        actions.push(versions.map(v => [v + ' 详情', prefix + v + '卡池']));
    }
    actions.push(help || !shown.length
        ? intro.map((cmd, i) => [['全部历史', '按版本', '按角色', '按装备'][i], cmd])
        : [
            ['全部历史', intro[0]],
            ['查询帮助', prefix + '卡池帮助'],
            ['社区帮助', '/喵喵社区帮助']
        ]);
    return { game, title, status, item, scope, full, shown, actions, intro, help, hint, total: rows.length, label: result.label };
}
function poolLines(d) {
    if (d.help) {
        return d.intro;
    }
    if (!d.shown.length) {
        return [d.hint];
    }
    return d.shown.flatMap(({ row: r, groups }) => [
        r.version + r.half + (r.mix ? ' · 集录祈愿' : '') + ' ' + r.from.slice(0, 10) + ' 至 ' + r.to.slice(0, 10),
        ...groups.map(g => g.label + ' ' + g.names.join('、'))
    ]);
}

export { historyStatus, poolHistory, poolLines, resolveItem };
