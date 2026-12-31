import { getArtworkLoader } from '@src/model/miao/artwork.js';
import * as mhy from 'alemonjs-mhy';
import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import EquipmentUsageCard from '@src/img/views/EquipmentUsageCard';
import { equipmentUsage } from '@src/model/miao/lelaerApi';
import { equipmentUsageArt } from '@src/model/miao/equipmentUsageArt';
import MaterialGapCard from '@src/img/views/MaterialGapCard';
import { remainingTraining, materialGap, stockRoleId, type StockSnapshot } from '@src/model/miao/materialGap';
import AtlasCard from '@src/img/views/AtlasCard';
import CharMaterialCard from '@src/img/views/CharMaterialCard';
import CharWikiCard from '@src/img/views/CharWikiCard';
import { guideRequest, characterGuide } from '@src/model/miao/characterGuide';
import { libraryReply } from './libraryReply';

export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const request = guideRequest(e.MessageText ?? '');

  if (!request) {
    return libraryReply(event, false, [['资料帮助', '/喵喵资料帮助']], '请核对角色所属游戏，例如 /原神胡桃图鉴 或 /星铁希儿图鉴。');
  }
  const { gs, tab, name, buttons } = request;

  if (gs && tab === '配装统计') {
    const record = await equipmentUsage(name);

    if (!record) {
      return libraryReply(event, false, buttons, name + ' 暂无社区配装样本，请稍后再试。');
    }
    const data = await equipmentUsageArt(record);
    const setsFirst = e.MessageText?.includes('圣遗物使用率');
    const summary = [name + ' · 配装统计', ...data.weapons.concat(data.sets).map(row => row.name + ' ' + row.rate + '%')].join('\n');

    return libraryReply(event, render(EquipmentUsageCard, { data: { ...data, setsFirst } }), buttons, summary);
  }
  if (tab === '素材') {
    buttons.splice(-1, 1, ['突破攻略', (gs ? '/原神' : '/星铁') + name + '突破']);
  }
  const stock = Reflect.get(mhy, 'getRailMaterialStock');
  const prefix = '/星铁' + name;
  const full = tab === '全行迹材料';
  const progress = request.progress;
  const check = progress !== undefined ? prefix + '剩余缺口 ' + progress : prefix + (full ? '全行迹缺口' : '材料缺口');
  const publicLinks: [string, string][] = [
    ['养成材料', prefix + '养成材料'],
    ['全行迹材料', prefix + '全行迹材料']
  ];
  let snapshot: StockSnapshot | undefined;

  let plan: Exclude<ReturnType<typeof remainingTraining>, string> | undefined;

  if (request.personal) {
    if (event.name !== 'private.message.create') {
      return libraryReply(event, false, publicLinks, '请私聊发送 ' + check + '，仅查询本人国服角色库存。');
    }
    if (progress !== undefined) {
      const result = remainingTraining(name, progress);

      if (typeof result === 'string') {
        return libraryReply(event, false, publicLinks, result);
      }
      plan = result;
    }
    if (typeof stock !== 'function') {
      return libraryReply(event, false, publicLinks, '请更新米哈游插件后查询库存。');
    }
    const result = await Promise.resolve(stock(event, stockRoleId(name))).catch(() => '暂时无法读取库存，请稍后重试。');

    if (typeof result === 'string') {
      return libraryReply(event, false, publicLinks, result);
    }
    snapshot = result;
  } else if (event.name === 'private.message.create' && request.game === 'sr' && (full || tab === '养成材料') && typeof stock === 'function') {
    buttons.splice(1, 1, ['材料缺口', check]);
  }
  const prepare = getArtworkLoader(mhy);
  const lookup = Reflect.get(mhy, 'mihoyoCharacterEntry');
  const data = await characterGuide(
    request,
    typeof prepare === 'function' ? (items, kind) => prepare(items, kind) : undefined,
    typeof lookup === 'function' ? (game, name) => lookup(game, name) : undefined
  );

  if (request.personal) {
    const needs = plan ? data.training?.map(series => series.filter(x => plan.counts[x.id]).map(x => ({ ...x, num: plan.counts[x.id] }))) : data.training;

    if (plan && needs?.flat().length !== Object.keys(plan.counts).length) {
      return libraryReply(event, false, publicLinks, '逐级材料编号与总表不一致，暂无法核对。');
    }
    const gap = snapshot && needs && materialGap(name, needs, snapshot);

    if (!gap || !snapshot) {
      return libraryReply(event, false, publicLinks, '没有可按材料编号核对的库存，请稍后重试。');
    }
    const image = await render(MaterialGapCard, { name, face: data.faceImg, full, data: gap, plan }).catch(() => false);
    const fallback = [
      name + ' · ' + (plan ? '剩余缺口' : full ? '全行迹缺口' : '材料缺口'),
      plan
        ? plan.label + ' · 手填进度，不折算合成。' + plan.skills.map(x => x.name + x.from + '→' + x.to).join('、')
        : '按从零培养总量计算，不扣已完成进度，不折算合成。',
      ...gap.rows.map(row => row.name + ' 需求 ' + row.num + ' · 持有 ' + (row.owned ?? '未知') + ' · 缺口 ' + (row.gap ?? '未知'))
    ].join('\n');

    if (!(await snapshot.isCurrent().catch(() => false))) {
      return libraryReply(event, false, publicLinks, '登录角色已变更，请重新查询。');
    }

    return libraryReply(
      event,
      Promise.resolve(image),
      [
        ['刷新', check],
        plan ? ['从零培养', prefix + '材料缺口'] : [full ? '仅晋阶与技能' : '含节点解锁', prefix + (full ? '材料缺口' : '全行迹缺口')],
        ['需求表', prefix + tab],
        ['本人背包', '/星铁材料背包 ' + snapshot.roleId],
        [plan ? '填写说明' : '按进度算', prefix + '剩余缺口']
      ],
      fallback
    );
  }
  const gsDetails = gs && { ...gs, gsData: data.gsData, faceImg: data.faceImg, materialIcons: data.materialIcons };
  const section =
    tab === '全行迹材料' ? '全行迹材料' : tab === '养成材料' ? '养成材料' : tab === '素材' ? '培养材料' : tab === '行迹' || tab === '星魂' ? tab : undefined;
  const image =
    gsDetails && tab !== '图鉴'
      ? tab === '素材'
        ? render(CharMaterialCard, { data: gsDetails })
        : render(CharWikiCard, { data: { ...gsDetails, mode: tab === '命座' ? 'cons' : tab === '天赋' ? 'talent' : 'wiki' } })
      : render(AtlasCard, { data: { ...data, section } });
  const materials =
    data.training?.flat().map(m => m.name + ' ×' + m.num) ??
    (data.gsData ? Object.values(data.gsData.materials).filter(Boolean) : data.srData?.materials.map(m => m.name + ' ×' + m.num));
  const g = data.gsData,
    s = data.srData;
  const entries =
    tab === '命座'
      ? g?.constellations
      : tab === '天赋'
        ? g?.talents
        : tab === '星魂'
          ? s?.eidolons.map(x => ({ name: x.name, desc: [x.effect] }))
          : tab === '行迹'
            ? s?.skills.map(x => ({ name: x.name, desc: [x.simple_desc] }))
            : undefined;
  const summary = entries
    ?.map((x, i) => {
      const desc = String(x.desc?.[0] ?? '')
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      return i + 1 + '. ' + x.name + (desc ? '\n' + desc.slice(0, 52) + (desc.length > 52 ? '…' : '') : '');
    })
    .join('\n\n');
  const fallback = [
    name + ' · ' + tab,
    [data.element, data.weaponType ?? data.srData?.path].filter(Boolean).join(' · '),
    data.training || tab === '素材'
      ? materials?.join('\n')
      : summary?.length
        ? summary
        : g
          ? ['生命值 ' + g.baseAttr.hp, '攻击力 ' + g.baseAttr.atk, '防御力 ' + g.baseAttr.def, ...g.talents.map(x => x.name)].join('\n')
          : s
            ? [...s.baseAttr.map(x => x.name + ' ' + x.num), ...s.skills.map(x => x.name)].join('\n')
            : '暂无详细资料'
  ]
    .filter(Boolean)
    .join('\n');

  return libraryReply(
    event,
    image.catch(() => false),
    buttons,
    fallback
  );
};
