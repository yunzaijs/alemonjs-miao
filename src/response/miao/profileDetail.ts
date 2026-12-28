import ProfileListCard from '@src/img/views/ProfileListCard';
import ArtifactListCard from '@src/img/views/ArtifactListCard';
import { profileArt } from '@src/model/miao/profileArt';
/**
 * 角色面板详情 — 单个角色的面板数据
 * 命令: /胡桃面板、/希儿详情、/角色名伤害
 */
import DamageCard from '@src/img/views/DamageCard';
import { damage, stances } from '@src/model/miao/damage';
import { libraryReply, sendRows } from './libraryReply';
import { miaoRouteRules } from '@src/constants/mihoyo';
import ProfileDetailCard from '@src/img/views/ProfileDetailCard';
import { fetchProfile } from '@src/model/miao/enka';
import type { MiaoEvent } from '../mw.js';
import { createEvent } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async (e: MiaoEvent) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const game = e.miao?.game === 'sr' ? 'sr' : 'gs';
  const base = game === 'sr' ? '/星铁' : '/原神';
  const text = e.MessageText;
  const uid = text.match(/(\d{9,10})\s*$/)?.[1] ?? (await mhy.getUserMainUid(event.UserId, game));
  const help: [string, string] = ['面板帮助', '/喵喵面板帮助'];

  if (!uid) {
    return libraryReply(event, false, [['游戏帮助', base + '帮助'], help], '请先绑定 UID，或发送 ' + base + '面板 加 UID 查询公开展示柜。');
  }
  const profileData = await fetchProfile(uid, game).catch(() => null);
  const list: [string, string] = ['面板列表', base + '面板 ' + uid];
  const equipment = game === 'sr' ? '遗器' : '圣遗物';
  const gear: [string, string] = [equipment + '总览', base + equipment + '列表 ' + uid];

  if (!profileData?.avatars.length) {
    return libraryReply(event, false, [list, help], '暂未获取到公开角色，请确认 UID 和游戏内展示设置。');
  }
  const charName = miaoRouteRules.profileDetail.exec(text)?.groups?.character;

  if (!charName) {
    const artifacts = miaoRouteRules.artifactList.test(text);
    const avatars = await profileArt(profileData.avatars, game);
    const data = { ...profileData, uid, game, avatars };
    const choices: [string, string][] = [];

    for (const a of avatars) {
      const cmd = base + a.name + '面板 ' + uid;

      if (miaoRouteRules.profileDetail.test(cmd)) {
        choices.push([a.name, cmd]);
      }
      if (choices.length === 5) {
        break;
      }
    }
    const image = artifacts ? renderComponentIsHtmlToBuffer(ArtifactListCard, { data }) : renderComponentIsHtmlToBuffer(ProfileListCard, { data });

    return sendRows(
      event,
      image,
      [choices, [artifacts ? list : gear, help]].filter(row => row.length),
      [base.slice(1) + ' · UID ' + uid, ...avatars.map(a => a.name + ' Lv.' + a.level)].join('\n')
    );
  }
  const matches = profileData.avatars.filter(a => a.name === charName || a.abbr === charName);

  if (matches.length !== 1) {
    return libraryReply(event, false, [list, help], '展示柜中没有唯一匹配的「' + charName + '」，可查询 ' + profileData.avatars.map(a => a.name).join('、'));
  }
  const calculate = /伤害\s*\d*$/.test(text);
  const [avatar] = await profileArt(matches, game, !calculate);

  if (calculate) {
    const stance = miaoRouteRules.profileDetail.exec(text)?.groups?.stance ?? '';
    const report = damage(game === 'sr' ? 'sr' : 'gs', avatar, stance);

    const buttons: [string, string][] = [
      ['角色面板', base + charName + '面板 ' + uid],
      ['喵喵帮助', '/喵喵帮助']
    ];

    for (const mode of ['', ...stances(avatar.id)]) {
      if (mode !== stance) {
        buttons.unshift([mode || '静态面板', base + charName + mode + '伤害 ' + uid]);
      }
    }
    const rows = [buttons.slice(0, 3), buttons.slice(3, 6), buttons.slice(6)].filter(row => row.length);

    if (typeof report === 'string') {
      return sendRows(event, false, rows, report);
    }

    return sendRows(
      event,
      renderComponentIsHtmlToBuffer(DamageCard, { data: { uid, avatar, report } }),
      rows,
      [
        avatar.name + ' · ' + (stance || '静态面板') + '伤害估算',
        ...report.notes,
        ...report.rows.map(x => x.title + ' 期望 ' + x.expected + ' · 暴击 ' + x.critical)
      ].join('\n')
    );
  }

  const buttons: [string, string][] = [list, gear];

  if (stances(avatar.id).length) {
    buttons.push(['伤害估算', base + charName + '伤害 ' + uid]);
  }
  buttons.push(help);

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(ProfileDetailCard, { data: { game, uid, avatar } }),
    buttons,
    avatar.name + ' Lv.' + avatar.level + ' · UID ' + uid + '\n' + (avatar.stats ?? []).map(x => x.name + ' ' + x.value).join('　')
  );
};
