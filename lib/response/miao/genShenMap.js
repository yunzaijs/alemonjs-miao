import { libraryReply } from './libraryReply.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { reportArt } from '../../model/miao/report.js';
import MapGuideCard, { mapUsers } from '../../img/views/MapGuideCard.js';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { createEvent } from 'alemonjs';

const SUB_MAP_ALIAS = {
    '&map_id=7': ['渊下宫', '渊下'],
    '&map_id=9': ['璃月地下', '层岩地下', '层岩']
};
function parseMapQuery(text) {
    const name = miaoRouteRules.genShenMap.exec(text)?.groups?.resource?.trim();
    return name ? { name, refresh: /刷新|更新/.test(text) } : null;
}
function resolveSubMap(name) {
    for (const [param, aliases] of Object.entries(SUB_MAP_ALIAS)) {
        const reg = new RegExp(aliases.join('|'), 'g');
        if (reg.test(name)) {
            return { resource: name.replace(reg, ''), mapParam: param };
        }
    }
    return { resource: name, mapParam: '' };
}
var genShenMap = async (e) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const text = e.MessageText;
    const query = parseMapQuery(text);
    const urlMap = 'https://act.mihoyo.com/ys/app/interactive-map/index.html';
    const buttons = [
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
    try {
        const res = await fetch(url, { method: 'get', signal: AbortSignal.timeout(15000) });
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || !/^image\/(png|jpeg|webp|gif)(;|$)/i.test(contentType)) {
            throw new Error('地图接口未返回有效图片');
        }
        const buffer = Buffer.from(await res.arrayBuffer());
        if (!buffer.length) {
            throw new Error('地图图片为空');
        }
        return libraryReply(event, Promise.resolve(buffer), buttons, '在原神官方地图搜索「' + resource + '」 ' + urlMap);
    }
    catch {
        return libraryReply(event, renderComponentIsHtmlToBuffer(MapGuideCard, { resource: resource.slice(0, 40), users: await reportArt(mapUsers(resource)) }), buttons, '点位图暂不可用，请在原神官方地图中筛选资源 ' + urlMap);
    }
};

export { genShenMap as default };
