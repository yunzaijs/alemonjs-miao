import { createEvent, useMessage, Format } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { getIoRedis } from '@alemonjs/db';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { planetRule } from '../../constants/mihoyo.js';
import { ranking, snapshot, stamp, compare } from '../../model/miao/planet.js';
import { getRankConfig } from '../../model/miao/profileRank.js';
import PlanetReport from '../../img/views/PlanetReport.js';

var planet = async (e) => {
    const cmd = planetRule.exec(e.MessageText ?? '')?.[1] ?? '';
    if (!cmd) {
        return;
    }
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create'] });
    const [message] = useMessage(event);
    async function reply(...lines) {
        const format = Format.create();
        const img = await renderComponentIsHtmlToBuffer(PlanetReport, { data: { title: cmd, lines } }).catch(() => false);
        if (Buffer.isBuffer(img) && img.length) {
            format.addImage(img);
        }
        else {
            const md = Format.createMarkdown();
            md.addText([cmd, ...lines].join('\n'));
            format.addMarkdown(md);
        }
        return message.send({ format });
    }
    if (cmd === '喵喵帮助') {
        return reply('/星布保存快照　/星布成长记录', '/星布成长对比　/星布周报', '手动记录，最多保留 60 次，90 天无更新过期。', '/星布提交排名　向本群公开游戏昵称和六项指标', '/星布退出排名　移除本群记录', '/星布房屋排名　/星布露卡树排名', '/星布居邻排名　/星布收藏排名', '/星布图鉴排名　/星布入住排名', '收藏按完成率，图鉴按收集数量。');
    }
    const redis = getIoRedis();
    if (!redis) {
        return reply('存储暂不可用');
    }
    const guild = e.GuildId;
    const user = event.UserId;
    const board = 'data:alemonjs-miao:planet:rank:' + guild;
    if (cmd.includes('排')) {
        if (!guild || event.IsPrivate) {
            return reply('请在群或频道内使用');
        }
        if (cmd === '退出排名') {
            await redis.hdel(board, user);
            return reply('已移除本群星布排名数据');
        }
        const config = await getRankConfig(guild);
        if (config.status) {
            return reply('本群排名已关闭');
        }
        if (cmd !== '提交排名') {
            const entries = await redis.hgetall(board);
            return reply(...ranking(Object.values(entries).map(v => JSON.parse(v)), cmd, config.number));
        }
    }
    const query = mhy.queryPlanet;
    if (!query) {
        return reply('请配套更新 alemonjs-mhy 后使用');
    }
    const result = await query(user, cmd !== '成长记录');
    if ('error' in result) {
        return reply(result.error);
    }
    const p = result.data;
    const now = snapshot(p);
    const value = JSON.stringify(now);
    if (cmd === '提交排名') {
        const saved = await redis
            .multi()
            .hset(board, user, value)
            .expire(board, 30 * 86400)
            .exec();
        if (!saved || saved.some(([error]) => error)) {
            return reply('保存失败，请稍后重试');
        }
        return reply('已提交 ' + p.name + ' 的六项指标', '/星布房屋排名　/星布退出排名');
    }
    const key = 'data:alemonjs-miao:planet:history:' + JSON.stringify([user, p.uid]);
    if (cmd === '保存快照') {
        const saved = await redis
            .multi()
            .lpush(key, value)
            .ltrim(key, 0, 59)
            .expire(key, 90 * 86400)
            .exec();
        if (!saved || saved.some(([error]) => error)) {
            return reply('保存失败，请稍后重试');
        }
        return reply(p.name + '　' + stamp(p.at), '已保存个人快照，未提交群排名。', '/星布成长记录　/星布成长对比');
    }
    const history = (await redis.lrange(key, 0, 59)).map(v => JSON.parse(v));
    if (!history.length) {
        return reply('请先发送 /星布保存快照');
    }
    if (cmd === '成长记录') {
        return reply(p.name + ' · 最近 10 次手动记录', ...history
            .slice(0, 10)
            .map(v => stamp(v.at) + '　树 ' + (v.露卡树 ?? '—') + '　房屋 ' + (v.房屋 ?? '—') + '　收藏 ' + (v.收藏 ?? '—') + (v.收藏 === null ? '' : '%')));
    }
    const base = cmd === '周报' ? history.find(v => p.at - v.at >= 7 * 86400000 && p.at - v.at < 8 * 86400000) : history[0];
    return base ? reply(p.name, ...compare(now, base)) : reply('缺少 7 天前的快照，请定期发送 /星布保存快照');
};

export { planet as default };
