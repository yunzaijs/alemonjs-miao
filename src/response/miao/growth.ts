import { guideReply } from './guideReply';
import { artwork } from '@src/model/miao/materials.js';
import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { guideRequest } from '@src/model/miao/characterGuide';
import { growthRequest } from '@src/model/miao/growthRequest';
import { latestGrowthAvatar } from '@src/model/miao/gearSnapshot';
import { profileGrowth } from '@src/model/miao/profileGrowth';
import { srArtName } from '@src/model/miao/srNames';
import { inventoryForGrowth } from '@src/model/miao/growthInventory';
import { growth } from '@src/model/miao/growth';
import GrowthCard from '@src/img/views/GrowthCard';
import { sendRows } from './libraryReply';

export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const text = e.MessageText.trim();

  if (miaoRouteRules.growthGuide.test(text) || miaoRouteRules.growthHelp.test(text)) {
    const rail = text.includes('星铁');
    const both = !rail && !text.includes('原神');
    const genshin: [string, string, string][] = [
      ['角色等级', '最后一个数字是目标等级。', '/养成计算 刻晴 80'],
      ['天赋等级', '依次填写普攻、元素战技、元素爆发的目标等级。', '/养成计算 胡桃 天赋 9 9 10'],
      ['武器突破', '等级后的 + 表示已完成该阶段突破。', '/养成计算 雾切 80'],
      ['材料清单', '把胡桃换成你要培养的角色。', '/胡桃素材']
    ];
    const star: [string, string, string][] = [
      ['分阶段计算', '前两项是当前的角色和光锥等级，后两项是目标等级。', '/星铁绯英养成 60 60 到 80 80'],
      ['指定行迹', '依次填写角色、光锥、普攻、战技、终结技、天赋。', '/星铁克拉拉养成75 80 6 9 9 9'],
      ['仅算晋阶', '不计入技能与行迹升级费用。', '/星铁克拉拉晋阶预算'],
      ['材料清单', '把克拉拉换成你要培养的角色。', '/星铁克拉拉素材']
    ];
    const gsGroup = { title: '原神', extra: '通用预算不扣个人库存', rows: genshin };
    const srGroup = { title: '星穹铁道', extra: '角色与光锥', rows: both ? star.slice(0, 1) : star };
    const examples = rail ? star : genshin;
    const labels = rail ? ['阶段', '行迹', '晋阶'] : ['角色', '天赋', '武器'];

    return guideReply(
      event,
      {
        game: rail ? 'sr' : 'gs',
        title: '养成计算',
        tag: '指令示例',
        meta: rail ? '角色 · 光锥 · 行迹' : both ? '角色 · 天赋 · 武器 · 光锥' : '角色 · 天赋 · 武器',
        footer: '/喵喵养成帮助',
        groups: both ? [gsGroup, srGroup] : [rail ? srGroup : gsGroup]
      },
      [labels.map((label, i) => [label, examples[i][2]]), [['材料', examples[3][2]], rail ? ['原神', '/原神角色养成计算'] : ['星铁', '/星铁角色养成计算']]]
    );
  }
  const input = miaoRouteRules.growthPrefix.test(text) ? growthRequest(text) : undefined;

  if (typeof input === 'string') {
    return sendRows(
      event,
      false,
      [
        [
          ['刻晴养成', '/养成计算 刻晴'],
          ['雾切养成', '/养成计算 雾切 80']
        ]
      ],
      input
    );
  }
  if (input?.kind === 'weapon') {
    return (await import('./weaponWiki.js')).weaponQuery(e, input.text);
  }
  const getUid = () => mhy.getUserMainUid(event.UserId, 'gs');
  const personal = input && !input.explicit && event.name.startsWith('private.');
  const saved = personal ? await latestGrowthAvatar(event, getUid, input.name).catch(() => undefined) : undefined;
  const origin = input && (personal || input.explicit) ? profileGrowth(input, saved) : undefined;
  const onlySkills = origin?.skillsOnly ?? input?.onlySkills;
  const promotion = miaoRouteRules.srPromotion.exec(text)?.groups;
  const args = origin?.args ?? input?.args ?? promotion?.args ?? miaoRouteRules.growth.exec(text)?.groups?.args;
  const request = input
    ? { name: input.name, game: 'gs' as const }
    : guideRequest(
        args === undefined ? (text.includes('星铁') ? '/星铁克拉拉素材' : '/原神胡桃素材') : text.replace(/\s*(?:晋阶预算|养成计算|养成|计算).*$/s, '素材')
      );
  const examples: [string, string][][] = [
    [
      ['胡桃养成', '/原神胡桃养成'],
      ['克拉拉', '/星铁克拉拉养成']
    ]
  ];

  if (!request) {
    return sendRows(event, false, examples, '请核对游戏和角色名。');
  }
  const { name, game } = request;
  const prefix = (game === 'sr' ? '/星铁' : '/原神') + name;
  const d = growth(game, name, args ?? '', !!promotion);

  if (typeof d === 'string') {
    if (game === 'sr') {
      return sendRows(
        event,
        false,
        [
          [
            ['晋阶预算', prefix + '晋阶预算'],
            ['养成材料', prefix + '养成材料'],
            ['行迹材料', prefix + '全行迹材料']
          ]
        ],
        d
      );
    }

    return sendRows(event, false, examples, d);
  }
  const inventoryUid =
    game === 'gs' && event.name.startsWith('private.') && typeof Reflect.get(mhy, 'getGsGrowthInventory') === 'function'
      ? await getUid().catch(() => null)
      : null;
  const inventory = await inventoryForGrowth(d, event.UserId, inventoryUid, Reflect.get(mhy, 'getGsGrowthInventory'));
  const portrait: { name: string; icon?: string } = { icon: artwork(game, 'face', name), name: game === 'sr' ? srArtName(name.replace(/Pro$/, '')) : name };
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await Promise.allSettled([prepare([portrait], game), prepare(d.rows, game === 'gs' ? 'material' : 'srMaterial')]);
  }
  if ((origin?.personal && (await getUid()) !== saved?.uid) || (inventory?.status === 'ok' && (await getUid()) !== inventoryUid)) {
    return sendRows(event, false, examples, '当前 UID 已切换，请重新计算。');
  }
  const example =
    prefix +
    (promotion ? '晋阶预算 ' : '养成 ') +
    (d.promotionOnly
      ? '60 60 到 80 80'
      : game === 'sr'
        ? '75 80 6 9 9 9' + (d.extraLabels.length === 1 ? ' 9' : d.extraLabels.length === 2 ? ' 5 5' : '')
        : '81 90 9 9 9');

  const switchArgs = [d.from, d.to].map((levels, i) => levels[0] + (d.promoted[i] ? '+' : '') + ' ' + levels[1]).join(' 到 ');
  const toggle: [string, string] = promotion ? ['含行迹', prefix + '养成 ' + switchArgs] : ['仅晋阶', prefix + '晋阶预算 ' + switchArgs];

  return sendRows(
    event,
    render(GrowthCard, {
      data: d,
      mode: input ? (onlySkills ? 'talent' : 'character') : undefined,
      inventory,
      origin,
      face: portrait.icon,
      example: args === undefined ? example : ''
    }),
    [
      [
        ['满级预算', prefix + '养成'],
        ['阶段预算', example],
        ['材料图鉴', prefix + '素材'],
        ...(game === 'sr'
          ? [['养成材料', prefix + '养成材料'] as [string, string], d.missingTraces ? (['行迹材料', prefix + '全行迹材料'] as [string, string]) : toggle]
          : []),
        ...(personal ? [['更新面板', '/原神更新面板'] as [string, string]] : [])
      ]
    ],
    [
      input || args !== undefined ? text : example,
      ...(origin ? [origin.notice] : []),
      ...(inventory?.status === 'ok'
        ? ['扣除背包后还需（角色与天赋）', ...(inventory.rows.length ? inventory.rows.map(row => row.name + ' × ' + row.count) : ['材料已备齐'])]
        : inventory
          ? ['背包数据暂不可用，以下为总需求。']
          : []),
      ...(game === 'sr' ? [d.traceScope] : []),
      ...(d.stageRange ? ['按两端晋阶阶段的技能上限计算。'] : []),
      ...d.labels.flatMap((label, i) => input && (i === 1 || (i === 0 && onlySkills))
          ? []
          : [label + ' ' + d.from[i] + (i === 0 && d.promoted[0] ? '+' : '') + ' → ' + d.to[i] + (i === 0 && d.promoted[1] ? '+' : '')]
      ),
      ...(onlySkills ? [] : ['角色经验 ' + d.exp]),
      game === 'gs'
        ? '升级、突破与天赋摩拉 ' + d.totalMora + ' · 大英雄的经验约 ' + d.books + ' 本'
        : (d.promotionOnly ? '仅晋阶信用点 ' : '突破与技能费用 ') + d.money,
      ...d.rows.map(x => x.name + (x.series ? '系列（低→高）' : '') + ' ' + x.counts.join(' / ')),
      ...(input ? [] : [d.labels[1] + '经验（三至五星） ' + d.gear.join(' / ')])
    ].join('\n')
  );
};
