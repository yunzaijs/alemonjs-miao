import { createEvent, type EventsEnum } from 'alemonjs';
import { getIoRedis } from '@alemonjs/db';
import { getUserMainUid } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { example, simulate, history, saveRotation, type Rotation } from '@src/model/miao/rotation';
import { profileKey } from '@src/model/miao/profileBackup';
import { fetchProfile } from '@src/model/miao/enka';
import { reportArt } from '@src/model/miao/report';
import { targetLevel } from '@src/model/miao/enemyLevel';
import RotationCard from '@src/img/views/RotationCard';
import { sendRows, missingUidReply } from './libraryReply';

export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'private.interaction.create', 'message.create', 'interaction.create'] });
  const m = miaoRouteRules.rotation.exec(e.MessageText.trim());

  if (!m) {
    return;
  }
  const [, prefix, op, arg = ''] = m;
  const game = prefix === '星铁' ? 'sr' : 'gs';
  const base = game === 'sr' ? '/星铁' : '/原神';
  const recent = base + '历史队伍伤害';
  const buttons: [string, string][][] = [
    [
      ['最近记录', recent],
      ['总伤排序', recent + '总伤'],
      ['秒伤排序', recent + 'DPS']
    ],
    [
      ['模拟说明', base + '队伍伤害帮助'],
      ['面板', base + '面板']
    ]
  ];

  if (game === 'sr') {
    buttons[0].push(['行动效率', recent + '效率']);
  }
  const reply = (s: string) => sendRows(event, false, buttons, s);
  const list = op.startsWith('历史');

  if (op.endsWith('帮助') || (!list && !arg && op.startsWith('队伍'))) {
    return reply(
      '私聊 ' +
        base +
        '队伍伤害 ' +
        example(game) +
        '\n使用当前展示柜的 2 至 4 人。格式为 秒数@角色:技能行x次数/状态+队友。按单人伤害页编号，省略编号取第一行，省略时长不计秒伤。联动逐步指定。原神自动排轴示例 /原神队伍伤害 排轴1秒 夜兰:2 胡桃:2x5/蒸发+夜兰 夜兰:2回能70。初始满能量，按基础冷却等待。星铁示例 /星铁队伍伤害 排轴2轮 战技点3/5 桑博:1 卡芙卡:2。按固定速度循环，普攻加一点，战技减一点，其他不变。末尾加点-2可指定消耗。\n' +
        recent +
        ' 1 3 对比第 1、3 条，' +
        base +
        '清除队伍伤害 删除本人记录。'
    );
  }
  const bot = event.BotId ?? event.Target?.BotId;

  if (!event.name.startsWith('private.') || !event.UserId || !bot || !event.Platform) {
    return reply('请在私聊中查看自己的队伍模拟与历史。');
  }
  const active = () => getUserMainUid(event.UserId, game);
  const uid = await active();

  if (!uid) {
    return missingUidReply(event, game, 'profile');
  }
  const key = profileKey({ Platform: event.Platform, BotId: bot, UserId: event.UserId }, game, uid, 'rotation');
  let records: Rotation[] = [];
  let title = '队伍伤害模拟',
    meta = '';

  try {
    if (op.includes('清除')) {
      if (!op.startsWith('确认')) {
        return reply('将删除当前 UID 的队伍历史，请发送 ' + base + '确认清除队伍伤害 ' + uid);
      }
      if (arg !== uid || (await active()) !== uid) {
        return reply('请重新核对当前 UID。');
      }
      await getIoRedis().del(key);

      return reply('已清除当前角色的队伍记录。');
    }
    if (list) {
      const order = op.slice('历史队伍伤害'.length).toUpperCase();
      const all = await history(key, order);

      if (!all.length) {
        return reply('暂无符合条件的模拟记录。请先私聊 ' + base + '队伍伤害 ' + example(game));
      }
      if (arg) {
        if (!/^(?:[1-9]|1\d|20)(?:\s+(?:[1-9]|1\d|20))?$/.test(arg)) {
          return reply('请输入一至两个记录序号。');
        }
        const ids = arg.split(/\s+/).map(Number);

        if (ids.some(n => n > all.length)) {
          return reply('当前共有 ' + all.length + ' 条记录。');
        }
        records = ids.map(n => all[n - 1]);
        meta = '记录 #' + ids.join(' 与 #');
      } else {
        records = all.slice(0, 5);
        meta = '前 ' + records.length + ' / ' + all.length + ' 条';
      }
      title = '队伍历史 · ' + (order || '最近');
    } else {
      const profile = await fetchProfile(uid, game, { view: true, owner: profileKey(event, game, uid, 'recent') });

      if (!profile || profile.stale) {
        return reply('暂时无法取得最新展示柜，请更新面板再试。');
      }
      const result = simulate(game, profile.avatars, arg, await targetLevel(event, game));

      if (typeof result === 'string') {
        return reply(result);
      }
      if ((await active()) !== uid) {
        return reply('角色已切换，请重新查询。');
      }
      records = [result];
      meta = '按指定行动顺序 · ' + result.steps.length + ' 步';
      await saveRotation(key, result);
    }
    const art = list ? [] : await reportArt(records[0].members, game).catch(() => []);
    const faces = Object.fromEntries(art.map(a => [a.name, a.faceImg]));
    const image = await render(RotationCard, { data: { game, uid, records, title, list, meta, faces } }).catch(() => false);

    if ((await active()) !== uid) {
      return reply('角色已切换，请重新查询。');
    }

    return sendRows(
      event,
      Promise.resolve(image),
      buttons,
      records
        .map(r => r.command + ' · 总伤 ' + r.total + (r.av ? ' · 每百行动值 ' + Math.round((100 * r.total) / r.av) : ' · 秒伤 ' + (r.dps ?? '未指定时长')))
        .join('\n')
    );
  } catch {
    return reply('队伍模拟或记录暂时不可用，请稍后重试。');
  }
};
