import { mapEntry, loadMap, clearMap } from '@src/model/miao/mapCache';
import { libraryReply } from './libraryReply';
/**
 * 地图资源查询 — 查询原神大地图资源位置
 * 命令: /喵喵甜甜花在哪里、/喵喵刷新甜甜花在哪里
 */
import { miaoRouteRules } from '@src/constants/mihoyo';
import { reportArt } from '@src/model/miao/report';
import MapGuideCard, { mapUsers } from '@src/img/views/MapGuideCard';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { createEvent, EventsEnum } from 'alemonjs';

/** 子地图别名映射 */
const SUB_MAP_ALIAS: Record<string, string[]> = {
  '&map_id=7': ['渊下宫', '渊下'],
  '&map_id=9': ['璃月地下', '层岩地下', '层岩']
};

function parseMapQuery(text: string): { name: string; refresh: boolean } | null {
  const name = miaoRouteRules.genShenMap.exec(text)?.groups?.resource?.trim();

  return name ? { name, refresh: /刷新|更新/.test(text) } : null;
}

/** 解析子地图参数 */
function resolveSubMap(name: string): { resource: string; mapParam: string } {
  for (const [param, aliases] of Object.entries(SUB_MAP_ALIAS)) {
    const reg = new RegExp(aliases.join('|'), 'g');

    if (reg.test(name)) {
      return { resource: name.replace(reg, ''), mapParam: param };
    }
  }

  return { resource: name, mapParam: '' };
}

export default async (e: EventsEnum) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const text = e.MessageText;

  const manage = miaoRouteRules.mapManage.exec(text);
  const query = manage ? { name: manage[2], refresh: false } : parseMapQuery(text);

  const urlMap = 'https://act.mihoyo.com/ys/app/interactive-map/index.html';
  const buttons: [string, string][] = [
    ['官方地图', urlMap],
    ['资料帮助', '/喵喵资料帮助']
  ];

  if (!query?.name) {
    return libraryReply(event, false, buttons, '请输入资源名称，如 /喵喵甜甜花在哪里');
  }
  const { resource, mapParam } = resolveSubMap(query.name);

  if (!mapParam && resource.length <= 24 && miaoRouteRules.gsRoute.test('/原神' + resource + '采集路线')) {
    buttons.unshift(['采集路线', '/原神' + resource + '采集路线']);
  }

  logger.debug('[genShenMap] 地图资源查询', { resource, mapParam, refresh: query.refresh });

  const url = `https://map.minigg.cn/map/get_map?resource_name=${encodeURIComponent(resource)}&is_cluster=false${mapParam}`;

  const cached = mapEntry(url);

  if (manage) {
    if (!event.IsMaster) {
      return libraryReply(event, false, buttons, '地图缓存仅限机器人主人管理。');
    }
    if (!cached) {
      return libraryReply(event, false, buttons, '当前实例无该资源缓存。');
    }
    if (manage[1] === '确认清理') {
      clearMap(url);

      return libraryReply(event, false, buttons, '已清理「' + query.name + '」的单张地图。');
    }
    const msg = '当前实例 · ' + query.name + ' · 1 张地图 · ' + Math.ceil(cached.length / 1024) + ' KB';

    return libraryReply(event, false, manage[1] === '清理' ? [['确认清理', '/喵喵确认清理地图缓存 ' + query.name]] : buttons, msg);
  }
  if (cached && !query.refresh) {
    return libraryReply(event, Promise.resolve(cached), buttons, urlMap);
  }
  try {
    const buffer = await loadMap(url);

    return libraryReply(event, Promise.resolve(buffer), buttons, '在原神官方地图搜索「' + resource + '」 ' + urlMap);
  } catch {
    if (cached) {
      return libraryReply(event, Promise.resolve(cached), buttons, urlMap);
    }

    return libraryReply(
      event,
      renderComponentIsHtmlToBuffer(MapGuideCard, { resource: resource.slice(0, 40), users: await reportArt(mapUsers(resource)) }),
      buttons,
      '点位图暂不可用，请在原神官方地图中筛选资源 ' + urlMap
    );
  }
};
