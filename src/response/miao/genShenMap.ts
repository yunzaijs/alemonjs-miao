/**
 * 地图资源查询 — 查询原神大地图资源位置
 * 命令: /喵喵甜甜花在哪里、/喵喵刷新甜甜花在哪里
 */
import { miaoRouteRules } from '@src/constants/mihoyo';
import MapGuideCard from '@src/img/views/MapGuideCard';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { createEvent, EventsEnum, Format, useMessage } from 'alemonjs';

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

  const [message] = useMessage(event);
  const text = e.MessageText;

  const query = parseMapQuery(text);

  if (!query?.name) {
    const md = Format.createMarkdown();

    md.addText('请输入资源名称，如: /喵喵甜甜花在哪里');

    const format = Format.create();

    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const { resource, mapParam } = resolveSubMap(query.name);

  logger.debug('[genShenMap] 地图资源查询', { resource, mapParam, refresh: query.refresh });

  const url = `https://map.minigg.cn/map/get_map?resource_name=${encodeURIComponent(resource)}&is_cluster=false${mapParam}`;

  try {
    const res = await fetch(url, { method: 'get', signal: AbortSignal.timeout(15000) });
    const contentType = res.headers.get('content-type') ?? '';

    if (!res.ok || !/^image\/(png|jpeg|webp|gif)(;|$)/i.test(contentType)) {
      throw new Error('地图接口未返回有效图片');
    }
    // 返回图片数据
    const buffer = Buffer.from(await res.arrayBuffer());

    if (!buffer.length) {
      throw new Error('地图图片为空');
    }
    const format = Format.create();

    format.addImage(buffer);
    void message.send({ format });
  } catch (err) {
    logger.error('[genShenMap] 请求失败', err);

    const format = Format.create();
    const md = Format.createMarkdown();

    const guide = await renderComponentIsHtmlToBuffer(MapGuideCard, { resource: resource.slice(0, 40) }).catch(() => null);

    if (guide) {
      format.addImage(guide);
    }
    md.addText('点位图暂不可用，请在原神官方地图中筛选资源 https://act.mihoyo.com/ys/app/interactive-map/index.html');
    format.addMarkdown(md);
    void message.send({ format });
  }
};
