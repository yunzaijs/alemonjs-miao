import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { simulate } from '@src/model/miao/simulator';
import SimulatorCard from '@src/img/views/SimulatorCard';
import { libraryReply } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const data = await simulate((e.MessageText ?? '').trim(), event.UserId).catch(() => '暂时无法读取套装目录或模拟记录，请稍后重试。');
  const help: [string, string] = ['喵喵帮助', '/喵喵帮助'];

  if (typeof data === 'string') {
    return libraryReply(event, false, [['查看上次', '/喵喵查看上次圣遗物'], help], data);
  }
  const { art, cv, weighted, slot } = data;
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await prepare([art], 'artifact');
  } else {
    art.icon = '';
  }
  const buttons: [string, string][] = [];

  if (art.level < 20) {
    buttons.push(['强化+4', '/喵喵强化圣遗物'], ['升满', '/喵喵一键强化圣遗物']);
  }
  buttons.push(
    ['重刷此位', '/喵喵刷圣遗物 ' + art.setName + ' ' + slot],
    data.domain ? ['重刷副本', '/喵喵刷副本 ' + data.domain + ' ' + slot] : ['随机重刷', '/喵喵刷圣遗物'],
    help
  );
  const fallback = [
    '圣遗物模拟 · ' + art.setName + ' · ' + art.name + ' +' + art.level,
    art.mainName + ' ' + art.mainValue,
    ...art.subStats.map(x => x.name + ' ' + x.value),
    '双暴分 ' + cv.toFixed(1) + ' · 加权词条 ' + weighted.toFixed(1)
  ].join('\n');

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(SimulatorCard, { data }).catch(() => false),
    buttons,
    fallback
  );
};
