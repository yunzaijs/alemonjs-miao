import { createEvent, EventsEnum } from 'alemonjs';
import { getUserMainUid } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { backup } from '@src/model/miao/profileBackup';
import { reportArt } from '@src/model/miao/report';
import { miaoRouteRules } from '@src/constants/mihoyo';
import BackupCard from '@src/img/views/BackupCard';
import { missingUidReply, sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });

  if (!event.name.startsWith('private.')) {
    return sendRows(event, false, [[['面板帮助', '/喵喵面板帮助']]], '请私聊管理你的面板备份。');
  }
  const [, prefix, action, view, page] = miaoRouteRules.profileBackup.exec(e.MessageText.trim()) ?? [];
  const game = prefix === '星铁' ? 'sr' : 'gs',
    base = game === 'sr' ? '/星铁' : '/原神';
  const op = action || view;

  if (op === '备份管理') {
    return sendRows(
      event,
      false,
      [
        [
          ['保存备份', base + '备份面板'],
          ['恢复上版', base + '恢复面板']
        ],
        [
          ['删除备份', base + '删除面板备份'],
          ['返回', base + '面板备份']
        ]
      ],
      base.slice(1) + ' · 备份管理\n保存和恢复只影响本地备份，不修改游戏内装备。'
    );
  }
  const menu: [string, string][][] = [
    [
      ['查看备份', base + '面板备份'],
      ['备份配装', base + '备份配装'],
      ['查看变化', base + '面板变化']
    ],
    [
      ['管理', base + '备份管理'],
      ['面板帮助', '/喵喵面板帮助']
    ]
  ];

  if (game === 'gs') {
    menu.push([['装备快照', '/原神装备快照']]);
  }
  const d = await backup(event, game, op, () => getUserMainUid(event.UserId, game), Number(page ?? 1)).catch(() => '备份或展示柜暂不可用，请稍后重试。');

  if (typeof d === 'string') {
    return sendRows(event, false, menu, d);
  }
  if ('missingUid' in d) {
    return missingUidReply(event, game, 'backup');
  }
  if ('restore' in d) {
    return sendRows(
      event,
      false,
      [
        [
          ['确认恢复', base + '确认恢复面板 ' + d.restore],
          ['取消', base + '取消备份操作 ' + d.restore]
        ]
      ],
      ['确认交换本地备份？', 'UID ' + d.uid, '当前版本  ' + d.from, '恢复版本  ' + d.to, '不会改变游戏内装备。请在 60 秒内确认。'].join('\n')
    );
  }
  if ('confirmation' in d) {
    return sendRows(
      event,
      false,
      [
        [
          ['确认删除', base + '确认删除面板备份 ' + d.confirmation],
          ['取消', base + '取消备份操作 ' + d.confirmation]
        ]
      ],
      '将删除 UID ' + d.uid + ' 的两版面板与配装。确认后无法恢复。\n请在 60 秒内确认。'
    );
  }
  if (op === '备份面板' || op.startsWith('确认恢复面板 ')) {
    const title = base.slice(1) + (op === '备份面板' ? '面板已备份' : '已恢复上版备份');

    return sendRows(
      event,
      false,
      [
        [
          ['查看', base + '面板备份'],
          ['变化', base + '面板变化'],
          ['管理', base + '备份管理']
        ]
      ],
      [title, '', 'UID ' + d.uid, '角色　' + d.total + ' 位', '数据时间　' + d.at].join('\n')
    );
  }
  const rows = await reportArt(d.rows, game).catch(() => d.rows);
  const next = base + (op === '面板变化' || op === '备份配装' ? op : '面板备份') + ' 第';
  const nav: [string, string][] = [];

  if (d.page > 1) {
    nav.push(['上一页', next + (d.page - 1) + '页']);
  }
  if (d.page < d.pages) {
    nav.push(['下一页', next + (d.page + 1) + '页']);
  }
  if (nav.length) {
    menu.unshift(nav);
  }

  const gear = d.op === '备份配装' ? d.rows[0]?.gear : undefined;

  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(BackupCard, { data: { ...d, rows } }),
    menu,
    [
      op,
      d.at,
      ...(gear
        ? [
            gear.weapon?.name ?? '未装备',
            ...gear.artifacts.map(
              x => x.setName + ' +' + x.level + ' ' + x.mainName + x.mainValue + '\n' + x.subStats.map(y => y.name + ' ' + y.value).join('\n')
            )
          ]
        : []),
      ...d.rows.map(a => [a.name + ' · ' + a.status, ...a.changes.map(([k, o, v]) => k + '  ' + o + ' → ' + v)].join('\n'))
    ].join('\n')
  );
};
