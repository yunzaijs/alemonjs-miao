import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { characterMeta, reportArt } from '@src/model/miao/report';
import { getRoleSamples } from '@src/model/miao/lelaerApi';
import RoleSample from '@src/img/views/RoleSample';
import { sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const term = miaoRouteRules.roleSample.exec(e.MessageText)?.groups?.character;

  if (!term) {
    return;
  }
  const meta = characterMeta(term);
  const name = meta?.name ?? term;
  const rows = await getRoleSamples(name);
  const buttons: [string, string][][] = [
    [
      ['深渊使用', '/原神深渊使用率'],
      ['幽境使用', '/原神幽境危战使用率']
    ],
    [
      ['深渊持有', '/原神角色持有率'],
      ['幽境持有', '/原神幽境持有率'],
      ['幽境变化', '/原神幽境使用率变化']
    ]
  ];

  if (!rows.some(r => r.sample)) {
    return sendRows(event, false, buttons, name + ' 暂无可用的社区样本。');
  }
  const [item] = await reportArt([{ name }]);
  const fallback = [
    name + ' · 社区统计',
    ...rows.map(
      ({ label, sample: s }) => label +
        ' · ' +
        (s ? '使用率 ' + (s.use_rate === undefined ? '—' : s.use_rate + '%') + ' · 出场 ' + (s.appearances ?? '—') + ' / ' + (s.sample ?? '—') : '暂无数据')
    )
  ].join('\n');

  return sendRows(event, render(RoleSample, { data: { name, star: meta?.rarity, face: item.faceImg, rows } }), buttons, fallback);
};
