import { createEvent, EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { getIoRedis } from '@alemonjs/db';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { planetRule } from '@src/constants/mihoyo';
import { compare, ranking, snapshot, stamp, type Snapshot, type PlanetQuery } from '@src/model/miao/planet';
import { getRankConfig } from '@src/model/miao/profileRank';
import { libraryReply } from './libraryReply';
import PlanetReport, { planetGuide } from '@src/img/views/PlanetReport';

export default async (e: EventsEnum) => {
  const cmd = planetRule.exec(e.MessageText ?? '')?.[1] ?? '';

  if (!cmd) {
    return;
  }
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create'] });

  const receipt = (text: string, buttons: [string, string][] = [['成长帮助', '/星布喵喵帮助']]) => libraryReply(event, false, buttons, text);
  const save: [string, string] = ['保存快照', '/星布保存快照'];

  function reply(...lines: string[]) {
    const Frame = Reflect.get(mhy, 'MihoyoRecordFrame');
    const image = renderComponentIsHtmlToBuffer(PlanetReport, { data: { title: cmd, lines, Frame } }).catch(() => false);
    const buttons: [string, string][] = cmd.includes('排')
      ? [
          ['房屋排名', '/星布房屋排名'],
          ['收藏排名', '/星布收藏排名'],
          ['排行说明', '/星布喵喵帮助']
        ]
      : [
          ['成长记录', '/星布成长记录'],
          ['成长对比', '/星布成长对比'],
          ['周报', '/星布周报']
        ];

    if (cmd === '喵喵帮助') {
      buttons.push(['星布名片', '/星布名片']);
    } else if (!cmd.includes('排')) {
      buttons.push(['成长帮助', '/星布喵喵帮助']);
    }

    return libraryReply(event, image, buttons, [cmd, ...lines].join('\n'));
  }
  if (cmd === '喵喵帮助') {
    return reply(...planetGuide.flatMap(g => [g.title, g.note, ...g.items.map(([command, desc]) => command + '　' + desc)]));
  }
  const redis = getIoRedis();

  if (!redis) {
    return receipt('存储暂不可用');
  }
  const guild = (e as EventsEnum & { GuildId?: string }).GuildId;
  const user = event.UserId;
  const board = 'data:alemonjs-miao:planet:rank:' + guild;

  if (cmd.includes('排')) {
    if (!guild || event.IsPrivate) {
      return receipt('请在群或频道内使用');
    }
    if (cmd === '退出排名') {
      await redis.hdel(board, user);

      return receipt('已撤回本群星布成绩。', [
        ['房屋排名', '/星布房屋排名'],
        ['收藏排名', '/星布收藏排名']
      ]);
    }
    const config = await getRankConfig(guild);

    if (config.status) {
      return receipt('本群排名已关闭');
    }
    if (cmd !== '提交排名') {
      const entries = await redis.hgetall(board);

      return reply(
        ...ranking(
          Object.values(entries).map(v => JSON.parse(v) as Snapshot),
          cmd,
          config.number
        )
      );
    }
  }
  const query = (mhy as { queryPlanet?: PlanetQuery }).queryPlanet;

  if (!query) {
    return receipt('请配套更新 alemonjs-mhy 后使用');
  }
  const result = await query(user, cmd !== '成长记录');

  if ('error' in result) {
    return receipt(result.error);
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
      return receipt('保存失败，请稍后重试');
    }

    return receipt('已加入本群星布排名\n\n' + p.name + ' · 已提交六项指标', [
      ['房屋排名', '/星布房屋排名'],
      ['退出', '/星布退出排名']
    ]);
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
      return receipt('保存失败，请稍后重试');
    }

    return receipt('已保存个人快照\n\n' + p.name + '\n' + stamp(p.at), [
      ['记录', '/星布成长记录'],
      ['对比', '/星布成长对比']
    ]);
  }
  const history = (await redis.lrange(key, 0, 59)).map(v => JSON.parse(v) as Snapshot);

  if (!history.length) {
    return receipt('暂无成长记录，请先保存快照。', [save]);
  }
  if (cmd === '成长记录') {
    return reply(
      p.name + ' · 最近 10 次手动记录',
      ...history
        .slice(0, 10)
        .map(v => stamp(v.at) + '　树 ' + (v.露卡树 ?? '—') + '　房屋 ' + (v.房屋 ?? '—') + '　收藏 ' + (v.收藏 ?? '—') + (v.收藏 === null ? '' : '%'))
    );
  }
  const base = cmd === '周报' ? history.find(v => p.at - v.at >= 7 * 86400000 && p.at - v.at < 8 * 86400000) : history[0];

  return base ? reply(p.name, ...compare(now, base)) : receipt('缺少 7 天前的快照，暂时无法生成周报。', [save]);
};
