import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { characterMeta, reportArt } from '../../model/miao/report.js';
import { getRoleSamples } from '../../model/miao/lelaerApi.js';
import RoleSample from '../../img/views/RoleSample.js';
import { sendRows } from './libraryReply.js';

var roleSample = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const term = miaoRouteRules.roleSample.exec(e.MessageText)?.groups?.character;
    if (!term) {
        return;
    }
    const meta = characterMeta(term);
    const name = meta?.name ?? term;
    const rows = await getRoleSamples(name);
    const buttons = [
        [
            ['深渊使用率', '/原神深渊使用率'],
            ['幽境使用率', '/原神幽境危战使用率']
        ],
        [
            ['深渊持有率', '/原神角色持有率'],
            ['幽境持有率', '/原神幽境持有率'],
            ['幽境变化', '/原神幽境使用率变化']
        ]
    ];
    if (!rows.some(r => r.sample)) {
        return sendRows(event, false, buttons, name + ' 暂无可用的社区样本。');
    }
    const [item] = await reportArt([{ name }]);
    const fallback = [
        name + ' · 社区统计',
        ...rows.map(({ label, sample: s }) => label +
            ' · ' +
            (s ? '使用率 ' + (s.use_rate === undefined ? '—' : s.use_rate + '%') + ' · 出场 ' + (s.appearances ?? '—') + ' / ' + (s.sample ?? '—') : '暂无数据'))
    ].join('\n');
    return sendRows(event, renderComponentIsHtmlToBuffer(RoleSample, { data: { name, star: meta?.rarity, face: item.faceImg, rows } }), buttons, fallback);
};

export { roleSample as default };
