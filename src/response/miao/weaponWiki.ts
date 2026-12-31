import { artwork } from '@src/model/miao/materials';
import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { signatureAliases } from '@src/model/miao/equipmentAlias';
import { createEvent, EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { equipmentMax, equipmentPlan, lookupEquipment } from '@src/model/miao/equipment';
import WeaponWikiCard from '@src/img/views/WeaponWikiCard';
import { libraryReply } from './libraryReply';
export default (e: EventsEnum) => weaponQuery(e, e.MessageText.trim());
export async function weaponQuery(e: EventsEnum, text: string) {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });

  if (/(?:查看装备|装备查询)$/.test(text)) {
    const sr = text.includes('星铁');

    return libraryReply(
      event,
      false,
      sr
        ? [
            ['于夜色中', '/星铁于夜色中光锥图鉴'],
            ['喵喵帮助', '/喵喵帮助']
          ]
        : [
            ['魔女', '/喵喵查看装备 魔女'],
            ['护摩', '/喵喵查看装备 护摩'],
            ['喵喵帮助', '/喵喵帮助']
          ],
      sr ? '按光锥名称查询，例如 /星铁查看装备 于夜色中' : '请输入武器或套装名称，例如 /喵喵查看装备 魔女'
    );
  }

  const g = miaoRouteRules.equipmentGrowth.exec(text)?.groups;

  if (g && ((text.includes('星铁') && g.kind !== '光锥') || (text.includes('原神') && g.kind !== '武器'))) {
    return libraryReply(event, false, [['喵喵帮助', '/喵喵帮助']], '请核对游戏和装备类型。');
  }
  const data = await lookupEquipment(g ? (g.kind === '光锥' ? '/星铁' : '/原神') + g.term + g.kind + '图鉴' : text, await signatureAliases(event, text)).catch(
    () => '装备目录暂时无法读取，请稍后重试。'
  );
  const buttons: [string, string][] = [['喵喵帮助', '/喵喵帮助']];

  if (typeof data === 'string') {
    return libraryReply(event, false, buttons, data);
  }
  const plan = g ? equipmentPlan(data, g.levels) : undefined;
  const cmd = (data.game === 'sr' ? '/星铁' : '/原神') + data.name + data.type;

  if (typeof plan === 'string') {
    return libraryReply(event, false, [['装备图鉴', cmd + '图鉴']], plan);
  }
  if (data.type !== '圣遗物套装') {
    buttons.unshift(plan ? ['装备图鉴', cmd + '图鉴'] : ['满级养成', cmd + '养成']);
    if (plan) {
      buttons.unshift(['满级预算', cmd + '养成'], ['后期预算', cmd + '养成60到' + equipmentMax(data)]);
    }
  }
  if (data.type !== '圣遗物套装') {
    data.icon = artwork(data.game, 'weaponArt', data.name) ?? data.icon;
  }
  const prepare = getArtworkLoader(mhy, '装备图鉴');
  const materials = plan?.materials ?? data.info?.materials ?? [];
  const items = [data, ...data.parts, ...materials];

  if (typeof prepare === 'function') {
    await Promise.all([
      prepare([data], data.type === '圣遗物套装' ? 'artifact' : data.game === 'sr' ? 'lightCone' : 'weapon'),
      prepare(data.parts, data.game === 'sr' ? 'srArtifact' : 'artifact'),
      prepare(materials, data.game === 'sr' ? 'srMaterial' : 'material')
    ]);
  } else {
    items.forEach(x => {
      x.icon = '';
    });
  }
  if (data.type === '圣遗物套装' && data.tags.includes('五星')) {
    buttons.unshift(['模拟刷取', '/喵喵刷圣遗物 ' + data.name]);
  }
  const fallback = [
    data.name,
    ...data.tags,
    ...data.effects,
    ...(plan
      ? [
          plan.from + (plan.promoted ? '+' : '') + ' → ' + plan.to + (plan.promote ? '+' : '') + ' · 经验 ' + plan.exp,
          data.game === 'sr' ? '仅统计突破材料，未扣库存，未计经验消耗的货币' : '精锻用魔矿 ×' + plan.ore + ' · 升级与突破摩拉约 ' + plan.mora + '，未扣库存'
        ]
      : [...(data.info?.stats ?? []), data.info?.skill]),
    ...materials.map(x => x.name + ' ×' + x.num),
    ...data.parts.map(x => x.slot + ' · ' + x.name)
  ]
    .filter(Boolean)
    .join('\n');

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(WeaponWikiCard, { data, plan }).catch(() => false),
    buttons,
    fallback
  );
}
