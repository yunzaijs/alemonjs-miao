import { rankGains } from '@src/model/miao/rankGains';
import { memoryIds } from '@src/model/miao/memorySouls';
import { abundanceIds } from '@src/model/miao/abundance';
import { healingCone, hasHealingCone } from '@src/model/miao/healingCone';
import { healingBreak } from '@src/model/miao/weakness';
import { healing } from '@src/model/miao/healing';
import HealingCard from '@src/img/views/HealingCard';
import { srTableName } from '@src/model/miao/srNames';
import { detonationControls } from '@src/model/miao/dotSources';
import { detonationOptions, hasTeamAmp } from '@src/model/miao/dotTeam';
import { inspectDamage, compareVersion } from '@src/model/miao/damageIndex';
import { fireSets, shieldSet } from '@src/model/miao/srEffects';
import { hasConeScenario } from '@src/model/miao/coneBattle';
import { signatureAliases } from '@src/model/miao/equipmentAlias';
import { activeCover, coverKey } from '@src/model/miao/panelCover';
import { autoSnapshot } from '@src/model/miao/gearSnapshot';
import { compareWeapons } from '@src/model/miao/weaponCompare';
import WeaponCompareCard from '@src/img/views/WeaponCompareCard';
import { simulateGear, coneRanks } from '@src/model/miao/gearChange';
import GearChangeCard from '@src/img/views/GearChangeCard';
import { reportArt, reportPage } from '@src/model/miao/report';
import ProfileListCard from '@src/img/views/ProfileListCard';
import ArtifactListCard from '@src/img/views/ArtifactListCard';
import { profileArt } from '@src/model/miao/profileArt';
/**
 * 角色面板详情 — 单个角色的面板数据
 * 命令: /胡桃面板、/希儿详情、/角色名伤害
 */
import DamageCard from '@src/img/views/DamageCard';
import { targetLevel } from '@src/model/miao/enemyLevel';
import { damage, stances, hasDamageTable, hasEnhancedTable, hasSoulScenario, minimumSoulRank } from '@src/model/miao/damage';
import { missingUidReply, libraryReply, sendRows } from './libraryReply';
import { miaoRouteRules } from '@src/constants/mihoyo';
import ProfileDetailCard from '@src/img/views/ProfileDetailCard';
import { profileKey } from '@src/model/miao/profileBackup';
import { fetchProfile } from '@src/model/miao/enka';
import type { MiaoEvent } from '../mw.js';
import { createEvent } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async (e: MiaoEvent) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const reload = miaoRouteRules.reload.exec(e.MessageText);

  if (reload && !event.name.startsWith('private.')) {
    return libraryReply(event, false, [['面板帮助', '/喵喵面板帮助']], '重载本人面板仅限私聊。');
  }
  const game = (reload ? reload[1] === '星铁' : e.miao?.game === 'sr') ? 'sr' : 'gs';
  const base = game === 'sr' ? '/星铁' : '/原神';
  const listPage = miaoRouteRules.profileList.test(e.MessageText) || miaoRouteRules.artifactList.test(e.MessageText);
  const input = listPage ? e.MessageText.replace(/\s+第\d+页$/, '') : e.MessageText;
  const text = listPage
    ? input
    : game === 'sr' && miaoRouteRules.srWeaponDetail.test(e.MessageText)
      ? e.MessageText.replace(/武器(?=[\d\s]*$)/, '伤害')
      : e.MessageText;
  const uid = text.match(/(\d{9,10})\s*$/)?.[1] ?? (await mhy.getUserMainUid(event.UserId, game));
  const help: [string, string] = ['面板帮助', '/喵喵面板帮助'];

  if (reload?.[2] && reload[2] !== uid) {
    return libraryReply(event, false, [help], '当前角色已切换，请重新查询。');
  }
  const suffix = e.MessageText.match(/\s+第\d+页$/)?.[0] ?? '';

  if (!uid) {
    return missingUidReply(event, game, 'profile');
  }
  const privateList = event.name.startsWith('private.') && (!!reload || miaoRouteRules.profileList.test(text)) && !/\d{9,10}\s*$/.test(text);
  const refresh = !!miaoRouteRules.profileList.exec(text)?.groups?.refresh;
  const explicit = /\d{9,10}\s*$/.test(text);
  const update: [string, string] = ['更新面板', base + '更新面板' + (explicit ? ' ' + uid : '')];
  let cooldown = 0;
  let historyStatus = 'missing';
  const profileData = await fetchProfile(uid, game, {
    refresh,
    onCooldown: seconds => {
      cooldown = seconds;
    },
    localOnly: !!reload,
    onHistory: status => {
      historyStatus = status;
    },
    view: true,
    owner: privateList ? profileKey(event, game, uid, 'recent') : undefined
  }).catch(() => null);

  if (cooldown) {
    return libraryReply(
      event,
      false,
      [
        ...(privateList && historyStatus === 'available' ? [['读缓存', '/喵喵重载' + base.slice(1) + '面板'] as [string, string]] : []),
        ['查面板', base + '面板' + (privateList ? '' : ' ' + uid)],
        help
      ],
      'UID 尾号 ' +
        uid.slice(-4) +
        '\n数据源仍在冷却，本次未更新。\n' +
        cooldown +
        ' 秒后可重试 · 北京时间 ' +
        new Date(Date.now() + cooldown * 1000 + 28800000).toISOString().slice(11, 19)
    );
  }
  if (reload && !profileData) {
    return libraryReply(
      event,
      false,
      [['查询', base + '面板'], help],
      (historyStatus === 'expired' ? '本人面板缓存已过期。' : '暂无可用的本人私聊缓存。') + '\n请重新查询面板。'
    );
  }
  if ((privateList || profileData?.stale) && (await mhy.getUserMainUid(event.UserId, game)) !== uid) {
    return libraryReply(event, false, [help], '当前角色已切换，请重新查询。');
  }
  const list: [string, string] = ['面板列表', base + '面板 ' + uid];
  const equipment = game === 'sr' ? '遗器' : '圣遗物';
  const gear: [string, string] = [equipment + '总览', base + equipment + '列表 ' + uid];

  if (!profileData?.avatars.length) {
    const target = 'UID 尾号 ' + uid.slice(-4);
    const hint = profileData
      ? target + '\n展示柜没有返回角色详情。\n请核对 UID、已展示的角色和角色详情开关。\n刚修改过设置可稍后重试。'
      : target +
        '\n展示柜查询失败，暂时无法判断角色是否公开。' +
        (privateList
          ? historyStatus === 'expired'
            ? '\n历史缓存已过期。'
            : historyStatus === 'available'
              ? '\n可尝试重载本人缓存。'
              : '\n暂无可用的本人缓存。'
          : '') +
        '\n请稍后重试。';

    return libraryReply(
      event,
      false,
      [
        ['重试', listPage ? e.MessageText.trim() : text.trim()],
        privateList && !profileData && historyStatus === 'available' ? ['读缓存', '/喵喵重载' + base.slice(1) + '面板'] : ['我的UID', base + 'uid'],
        help
      ],
      (refresh ? '面板更新失败。' : '') + hint
    );
  }
  if (game === 'gs' && !profileData.stale && privateList && refresh) {
    await autoSnapshot(event, profileData, () => mhy.getUserMainUid(event.UserId, 'gs')).catch(() => undefined);
  }
  const source = [
    profileData.servName,
    profileData.stale ? '历史缓存' : profileData.cached ? '本地缓存' : '本次拉取',
    '获取于 ' + profileData.updateTime + ' 北京时间'
  ]
    .filter(Boolean)
    .join(' · ');
  const compare = miaoRouteRules.weaponCompare.exec(text)?.groups;

  if (compare && game === 'gs') {
    const result = compareWeapons(
      profileData.avatars,
      compare.character,
      Number(compare.index ?? 1),
      Number(compare.page ?? 1),
      await targetLevel(event, game)
    );

    if (typeof result === 'string') {
      return libraryReply(event, false, [list, help], result);
    }
    const [data] = await reportArt([result], game);
    const buttons: [string, string][] = [];
    const command = base + data.name + '武器';
    const page = (n: number) => command + data.index + ' 第' + n + '页 ' + uid;

    if (data.page > 1) {
      buttons.push(['上一页', page(data.page - 1)]);
    }
    if (data.page < data.pages) {
      buttons.push(['下一页', page(data.page + 1)]);
    }
    if (data.skills > 1) {
      buttons.push(['切换技能', command + ((data.index % Math.min(9, data.skills)) + 1) + ' ' + uid]);
    }
    buttons.push(['词条对比', base + data.name + '伤害' + data.index + ' ' + uid], ['原面板', base + data.name + '面板 ' + uid]);

    return libraryReply(
      event,
      renderComponentIsHtmlToBuffer(WeaponCompareCard, { data: { ...data, uid } }),
      buttons,
      [
        data.name + ' · ' + data.title + ' · 目标 Lv.' + data.level + ' · 精一估算（仅部分被动）',
        ...data.items.map(x => x.name + ' ' + (x.refinements ? '精一至精五 ' + x.refinements.join(' / ') : x.one))
      ].join('\n')
    );
  }
  const change = miaoRouteRules.gearChange.exec(text)?.groups;

  if (change) {
    const result = simulateGear(
      game,
      profileData.avatars,
      change.character,
      change.changes,
      await targetLevel(event, game),
      await signatureAliases(event, text)
    );

    if (typeof result === 'string') {
      return libraryReply(event, false, [list, gear, help], result);
    }
    const [data] = await reportArt([result], game);
    const fallback = [
      data.name + ' · 模拟换装 · 目标 Lv.' + data.level,
      ...data.swaps.map(s => s.before + ' → ' + s.after),
      ...(data.passive ? [data.passive] : []),
      ...data.hits.map(h => h.name + ' ' + h.before + ' → ' + h.after),
      ...data.metrics.map(m => m.name + ' ' + m.before + ' → ' + m.after),
      '仅比较公开词条，不修改实际装备。'
    ].join('\n');

    return libraryReply(
      event,
      renderComponentIsHtmlToBuffer(GearChangeCard, { data: { ...data, uid } }),
      [['原面板', base + data.name + '面板 ' + uid], gear, list, help],
      fallback
    );
  }
  const careQuery = game === 'sr' ? miaoRouteRules.srHealing.exec(text)?.groups : undefined;
  const supportQuery = game === 'sr' ? miaoRouteRules.srSupport.exec(text)?.groups : undefined;
  const guardQuery =
    game === 'sr'
      ? (miaoRouteRules.srDragon.exec(text)?.groups ?? miaoRouteRules.srShield.exec(text)?.groups ?? miaoRouteRules.srMatrix.exec(text)?.groups)
      : undefined;
  const detail = careQuery ?? guardQuery ?? supportQuery ?? miaoRouteRules.profileDetail.exec(text)?.groups;
  const charName = detail?.character;

  if (!charName) {
    const artifacts = miaoRouteRules.artifactList.test(text);
    const listCommand = reload || profileData.stale ? '/喵喵重载' + base.slice(1) + '面板 ' + uid : artifacts ? gear[1] : list[1];
    const page = reportPage(listCommand + suffix, profileData.avatars, 6);
    const avatars = await profileArt(page.items, game);
    const data = { ...profileData, source: page.pages > 1 ? source + ' · ' + page.label : source, uid, game, avatars, reload: !!reload || !!profileData.stale };
    const choices: [string, string][] = [];

    for (const a of avatars) {
      const cmd = base + a.name + '面板 ' + uid;

      if (miaoRouteRules.profileDetail.test(cmd)) {
        choices.push([a.name, cmd]);
      }
    }
    const image = artifacts ? renderComponentIsHtmlToBuffer(ArtifactListCard, { data }) : renderComponentIsHtmlToBuffer(ProfileListCard, { data });

    return sendRows(
      event,
      image,
      [choices.slice(0, 3), choices.slice(3), page.buttons, [update, artifacts ? list : gear, help]].filter(row => row.length),
      [
        base.slice(1) + ' · UID ' + uid,
        source,
        ...(profileData.stale ? [(reload ? '主动重载 · 历史数据 ' : '服务暂不可用 · 历史数据 ') + profileData.updateTime] : []),
        page.label,
        ...avatars.map(
          a => a.name +
            ' Lv.' +
            a.level +
            (artifacts ? '\n' + (a.artifacts?.length ? a.artifacts.map(x => x.setName + ' +' + x.level).join('、') : '暂无装备') : '')
        )
      ].join('\n')
    );
  }
  const matches = profileData.avatars.filter(
    a => a.name === charName || a.abbr === charName || (game === 'sr' && srTableName(a.name) === srTableName(charName))
  );

  if (matches.length !== 1) {
    return libraryReply(
      event,
      false,
      [list, help],
      '展示柜中没有唯一匹配的「' + charName + '」。\n\n可查询的角色\n' + profileData.avatars.map(a => a.name).join('、')
    );
  }
  const calculate = !!detail && (!!guardQuery || !!supportQuery || text.includes('伤害'));
  const [avatar] = await profileArt(matches, game, !calculate);

  if (careQuery) {
    const prefix = base + charName;
    const version = careQuery.version ?? (avatar.enhanced ? '强化' : '');
    const hp = careQuery.targetHp ? Number(careQuery.targetHp) : undefined;
    const recorded = careQuery.recorded ? Number(careQuery.recorded) : undefined;
    const active = !!careQuery.careCone || hp !== undefined || recorded !== undefined;
    const canSoul =
      ([1409, 1503].includes(avatar.id) || abundanceIds.has(avatar.id) || avatar.id === 1222 || (avatar.id === 1301 && avatar.cons === 6)) &&
      Number.isInteger(avatar.cons) &&
      avatar.cons >= 1 &&
      avatar.cons <= 6;
    const soul = careQuery.careSoul ? avatar.cons : 0;

    if (careQuery.careSoul && !canSoul) {
      return libraryReply(event, false, [list, help], '请确认已解锁丰饶星魂。加拉赫需要六魂，记忆角色支持风堇。');
    }
    const command = (on: boolean, v = version, target?: number, record?: number, simulate = !!soul) => prefix +
      v +
      (simulate ? '星魂' : '') +
      (on ? '光锥' : '') +
      '治疗量' +
      (on && target ? ' 目标生命' + target : on && record ? ' 记录治疗' + record : '') +
      ' ' +
      uid;
    const extra = healingBreak(avatar, soul);
    const coneActor =
      extra && avatar.combat && avatar.combat.break_dmg >= 0 ? { ...avatar, combat: { ...avatar.combat, break_dmg: avatar.combat.break_dmg + extra } } : avatar;
    const cone = active ? healingCone(coneActor, hp, recorded) : undefined;

    if (typeof cone === 'string') {
      return sendRows(event, false, [[['基础治疗', command(false)], list, help]], cone);
    }
    const report = healing(avatar, version === '强化', cone, soul);
    const actions: [string, string][] = [['技能伤害', prefix + version + (soul ? '星魂' : '') + '伤害 ' + uid], ['角色面板', prefix + '面板 ' + uid], help];

    if (hasEnhancedTable(avatar.id)) {
      actions.unshift([report?.enhanced ? '基础版' : '强化版', command(active, report?.enhanced ? '基础版' : '强化', hp, recorded)]);
    }
    if (hasHealingCone(avatar)) {
      actions.unshift([active ? '关闭光锥' : '开启光锥', command(!active)]);
    }
    if (canSoul) {
      actions.unshift([soul ? '关闭星魂' : '开启星魂', command(active, version, hp, recorded, !soul)]);
    }
    if (!report?.heals.length && !report?.extra.length) {
      return sendRows(event, false, [[list, help]], '暂无对应版本的治疗数据，请确认公开面板的属性及技能等级。');
    }
    const targets: [string, string][] = cone?.target ? [4000, 6000, 8000].filter(x => x !== hp).map(x => ['生命' + x, command(true, version, x)]) : [];

    if (cone?.record) {
      for (const value of Array.from(new Set(report.records.map(x => x.value))).slice(0, 4)) {
        if (value !== recorded) {
          targets.push(['治疗' + value, command(true, version, undefined, value)]);
        }
      }
    }
    if (active && hasConeScenario(avatar)) {
      targets.push(['光锥伤害', prefix + version + (soul ? '星魂' : '') + '光锥伤害 ' + uid]);
    }
    if ((cone?.target && hp) || (cone?.record && recorded)) {
      targets.push([cone.record ? '技能对照' : '多档对照', command(true)]);
    }
    const lines = [
      avatar.name + ' · 治疗量',
      ...(cone
        ? [cone.name + ' · 叠影 ' + cone.affix + ' · ' + cone.label + (cone.slots ? ' · 治疗 +' + Number((cone.bonus * 100).toFixed(2)) + '%' : '')]
        : []),
      ...(report.abundance?.lines.map(x => x.label + ' · ' + x.value) ?? []),
      ...report.heals.map(
        h => h.title +
          ' +' +
          h.value +
          (h.before !== undefined ? '（原 ' + h.before + '）' : '') +
          (h.low ? ' / ' + (report.abundance?.lowLabel ?? '低血') + ' +' + h.low : '')
      ),
      ...report.effects.map(x => x.label + ' · ' + x.value),
      ...report.extra.map(h => h.title + ' ' + h.hp + ' 生命 +' + h.value + (h.low ? ' / ' + (report.abundance?.lowLabel ?? '低血') + ' +' + h.low : '')),
      ...report.notes
    ];

    return sendRows(
      event,
      renderComponentIsHtmlToBuffer(HealingCard, { data: { uid, avatar, report } }),
      targets.length ? [actions, targets] : [actions],
      lines.join('\n')
    );
  }
  if (calculate) {
    const version = detail.version ?? (avatar.enhanced ? '强化' : '');
    const stance = (detail.stance ?? '').replace('队伍易伤后', '队伍易伤').replace(/^忆灵/, avatar.id === 1512 ? '' : '忆灵');
    const team = detail.team ?? '';
    const cipher =
      detail.ahaValue !== undefined
        ? { kind: 'aha' as const, value: Number(detail.ahaValue), targets: Number(detail.ahaTargets) }
        : detail.cipherValue === undefined
          ? undefined
          : { value: Number(detail.cipherValue), targets: Number(detail.cipherTargets) };
    const comrade = detail.comrade === undefined ? undefined : Number(detail.comrade);
    const accumulated = detail.accumulated ? Number(detail.accumulated) : undefined;
    const master = detail.master;
    const recordArg = master
      ? '师父' + master + ' '
      : accumulated
        ? '累计治疗' + accumulated + ' '
        : comrade
          ? '同袍攻击' + comrade + ' '
          : cipher
            ? (cipher.kind === 'aha' ? '全队非真伤' : '记录值') + cipher.value + ' 目标' + cipher.targets + ' '
            : '';
    const command = (mode: string, allies: string, variant = version) => base + charName + variant + mode.replace(/队伍易伤$/, '队伍易伤后') + '伤害 ' + (allies ? allies + ' ' : '') + recordArg + uid;
    const guardKind = avatar.id === 1208 ? '减伤' : '护盾';
    const guardCommand = (mode: string) => base + (avatar.id === 1001 ? '三月七' : charName) + mode + guardKind + ' ' + recordArg + uid;
    const supportCommand = (mode: string, variant = version) => base + charName + variant + mode + '辅助 ' + uid;
    const enemy = await targetLevel(event, game);
    const evaluate = (actor: Parameters<typeof damage>[1], mode = version + stance) => damage(
        game === 'sr' ? 'sr' : 'gs',
        actor,
        mode,
        team,
        profileData.avatars.map(x => (x.id === actor.id ? actor : x)),
        enemy,
        cipher,
        comrade,
        accumulated,
        master
      );
    const report = evaluate(avatar);
    const comparison = typeof report === 'string' ? undefined : compareVersion(avatar, report, profileData.avatars);
    const indexed = (n: number) => command(stance, team).replace('伤害 ', '伤害' + n + ' ');
    const inspection = detail.index && typeof report !== 'string' ? inspectDamage(avatar, report, Number(detail.index), profileData.avatars) : undefined;

    if (typeof inspection === 'string') {
      return libraryReply(event, false, [['全部伤害', command(stance, team)], help], inspection);
    }
    const buttons: [string, string][] = [
      ['角色面板', base + charName + '面板 ' + uid],
      ['喵喵帮助', '/喵喵帮助']
    ];

    const states = stances(avatar.id, avatar.cons).filter(state => {
      if (state === '队伍易伤') {
        return hasTeamAmp(team);
      }
      if (avatar.id === 1218 && avatar.cons === 6) {
        return ['烬煨1层', '烬煨3层', '烬煨5层', '烬煨9层', '满层结界'].includes(state) || stance.replace(/^星魂/, '').startsWith(state);
      }

      return true;
    });
    const isDebuff = [1108, 1210, 1111, 1218, 1005].includes(avatar.id);
    const usingCone = stance.endsWith('光锥');
    const modes = ['', ...states];

    if (game === 'sr' && hasConeScenario(avatar)) {
      if (isDebuff) {
        const current = usingCone ? stance.slice(0, -2) : stance;

        if (usingCone) {
          modes.splice(0, modes.length, '光锥', ...states.map(s => s + '光锥'), current);
        } else {
          modes.push((states.includes(current) ? current : '') + '光锥');
        }
      } else {
        modes.push('光锥');
      }
      if (avatar.id === 1102 && avatar.weapon?.name !== '于夜色中') {
        modes.push('再现光锥', '再现加速光锥');
      }
    }
    const partner = [8005, 8006].includes(avatar.id);
    const needsBreak = partner || [1321, 1225].includes(avatar.id);
    const setControls =
      (![1222, 1303, 1315, 1301, 1317].includes(avatar.id) || !!(typeof report !== 'string' && report.weakness)) &&
      game === 'sr' &&
      !!(fireSets(avatar) ?? shieldSet(avatar)) &&
      (!needsBreak || !!(typeof report !== 'string' && report.dance));
    const soulControls = game === 'sr' && hasSoulScenario(avatar.id) && avatar.cons >= minimumSoulRank(avatar.id, master);

    if (setControls || soulControls || memoryIds.has(avatar.id)) {
      modes.length = 0;
    }
    for (const mode of modes) {
      if (mode !== stance) {
        const label = isDebuff && usingCone ? (mode.endsWith('光锥') ? mode.slice(0, -2) || '清除易伤' : '关闭光锥') : mode;

        if (supportQuery) {
          buttons.unshift([mode ? '开启光锥' : '关闭光锥', supportCommand(mode)]);
          continue;
        }
        buttons.unshift([label || (team ? '基础状态' : '静态面板'), command(mode, team)]);
      }
    }
    if (game === 'sr' && avatar.id === 1005) {
      const options = detonationOptions(profileData.avatars);

      const controls = detonationControls(team, options);

      // QQ 最多十个按钮，先保留队友切换、词条对比和光锥切换。
      buttons.splice(Math.max(1, 10 - controls.length - (typeof report === 'string' ? 0 : 1)));
      for (const [label, next] of controls) {
        buttons.unshift([label, command(hasTeamAmp(next) ? stance : stance.replace('队伍易伤', ''), next)]);
      }
    }
    if (game === 'gs') {
      const allies = ['钟离', '夜兰', team.match(/万叶.*$/)?.[0] ?? '万叶'];

      if (buttons.length > 7) {
        buttons.pop();
      }
      const toggles = allies.map((name): [string, string] => [
        (team.includes(name) ? '移除' : '加入') + name.slice(0, 2),
        command(stance, allies.filter(x => (x === name ? !team.includes(x) : team.includes(x))).join(''))
      ]);

      buttons.splice(0, 0, ...toggles);
    }
    if (typeof report !== 'string') {
      if (inspection) {
        const { index } = inspection;

        buttons.length = 0;
        buttons.push(['全部伤害', command(stance, team)]);
        if (index > 1) {
          buttons.push(['上一项', indexed(index - 1)]);
        }
        if (index < report.rows.length) {
          buttons.push(['下一项', indexed(index + 1)]);
        }
        if (game === 'gs' && !team && !stance) {
          buttons.push(['武器对比', base + charName + '武器' + index + ' ' + uid]);
        }
        buttons.push(['角色面板', base + charName + '面板 ' + uid]);
      } else {
        if (report.dragon?.attacks.length) {
          for (const value of [2500, 3000, 4000].filter(x => x !== report.dragon?.comrade)) {
            const target = guardQuery ? guardCommand(stance) : command(stance, team);

            buttons.push(['同袍' + value, target.replace(/(伤害|护盾) (?:同袍攻击\d+ )?/, '$1 同袍攻击' + value + ' ')]);
          }
        }
        if (guardQuery || supportQuery || (report.aid && !report.rows.length)) {
          if (report.rows.length) {
            buttons.unshift(['技能伤害', command(stance, team)]);
          }
        } else {
          if (report.rows.length) {
            buttons.unshift(['词条对比', indexed(1)]);
          }
          if (report.matrix || report.dragon || report.shield || report.ice) {
            const q = report.rows.findIndex(r => r.slot === 'q');

            if (q >= 0 && !report.defOnly) {
              buttons.splice(1, 0, ['终结技', indexed(q + 1)]);
            }
            buttons.unshift([guardKind, guardCommand(stance)]);
          }
          if (report.aid || report.support || report.yukong) {
            buttons.unshift(['辅助效果', supportCommand(stance)]);
          }
        }
        if (game === 'sr' && (partner || avatar.id === 1321 || avatar.id === 1222)) {
          const barrage = report.rows.findIndex(row => row.title.endsWith('段集火'));

          if (barrage >= 0) {
            buttons.splice(1, 0, [partner ? '战技集火' : avatar.id === 1222 ? '四段集火' : '追击集火', indexed(barrage + 1)]);
          }
        }
        if (report.defOnly) {
          const ult = report.rows.findIndex(row => row.slot === 'q');
          const follow = report.rows.map(row => row.slot).lastIndexOf('t');

          if (ult > 0) {
            buttons.splice(1, 0, ['终结技', indexed(ult + 1)]);
          }
          if (follow > 0) {
            buttons.splice(1, 0, [report.rows[follow].title.endsWith('十段集火') ? '十段集火' : '七段集火', indexed(follow + 1)]);
          }
        }
      }
    }
    const ahaRecord = avatar.id === 1511 && !!avatar.elationLevel;

    if (game === 'sr' && (ahaRecord || avatar.id === 1406) && !inspection && typeof report !== 'string') {
      const current = command(stance, team);
      const prefix = ahaRecord ? '全队非真伤' : '记录值';

      if (cipher) {
        for (const n of ahaRecord ? [1, 3, 5] : [1, 2, 3]) {
          if (n !== cipher.targets) {
            buttons.splice(1, 0, [n + '个目标', current.replace(recordArg, prefix + cipher.value + ' 目标' + n + ' ')]);
          }
        }
        buttons.splice(ahaRecord ? 1 : 3, 0, [ahaRecord ? '清除记录' : '仅直伤', current.replace(recordArg, '')]);
      } else if (ahaRecord || avatar.talent?.q) {
        buttons.splice(1, 0, [ahaRecord ? '示例 · 全队10万' : '示例 · 10万记录', current.replace('伤害 ', '伤害 ' + prefix + '100000 目标3 ')]);
      }
    }
    if (setControls || soulControls || memoryIds.has(avatar.id)) {
      const withSet = stance.includes('套装');
      const withSoul = stance.startsWith('星魂');
      const toggle = (soul: boolean, set: boolean, cone: boolean) => memoryIds.has(avatar.id)
          ? (soul ? '星魂' : withSoul || stance.startsWith('忆灵') ? '忆灵' : '') + (cone ? '光锥' : '')
          : (soul ? '星魂' : '') + (set ? '套装' : stance.replace(/^星魂/, '').replace(/光锥$/, '').replace('套装', '')) + (cone ? '光锥' : '');
      const switchCommand = (mode: string) => {
        const target = guardQuery ? guardCommand(mode) : supportQuery ? supportCommand(mode) : command(mode, team);

        if (
          inspection &&
          typeof report !== 'string' &&
          report.rows[inspection.index - 1]?.masterHit &&
          avatar.cons >= 2 &&
          withSoul !== mode.startsWith('星魂')
        ) {
          const next = inspection.index + (withSoul ? -1 : 1);

          return !avatar.talent?.a && withSoul ? target : target.replace('伤害 ', '伤害' + next + ' ');
        }
        const removed = !mode.startsWith('星魂') && inspection && typeof report !== 'string' && report.rows[inspection.index - 1]?.soulOnly;

        return inspection && !removed ? target.replace('伤害 ', '伤害' + inspection.index + ' ') : target;
      };

      if (memoryIds.has(avatar.id)) {
        const active = withSoul || stance.startsWith('忆灵') || accumulated;
        const view = command((active ? '' : '忆灵') + (usingCone ? '光锥' : ''), team);

        buttons.splice(1, 0, [active ? '基础面板' : '忆灵技能', active && accumulated ? view.replace(recordArg, '') : view]);
        if (avatar.id === 1409 && avatar.memoSkill && !accumulated) {
          buttons.splice(2, 0, [
            '累计治疗5万',
            command((withSoul ? '星魂' : '忆灵') + (usingCone ? '光锥' : ''), team).replace('伤害 ', '伤害 累计治疗50000 ')
          ]);
        }
      }
      if (setControls) {
        buttons.splice(1, 0, [withSet ? '关闭套装' : '开启套装', switchCommand(toggle(withSoul, !withSet, usingCone))]);
      }
      if (soulControls) {
        buttons.splice(1, 0, [
          withSoul ? '关闭星魂' : '开启星魂',
          switchCommand(toggle(!withSoul, withSet, usingCone && (!withSoul || hasConeScenario(avatar))))
        ]);
      }
      if (isDebuff) {
        const current = stance.replace(/^星魂/, '').replace(/光锥$/, '');

        for (const state of ['', ...states].filter(x => x !== current)) {
          buttons.splice(2, 0, [state || '清除易伤', switchCommand((withSoul ? '星魂' : '') + state + (usingCone ? '光锥' : ''))]);
        }
      }
      if (avatar.id === 1102) {
        const choices = ['', '再现', '再现加速'].filter(x => x !== (stance.match(/再现加速|再现/)?.[0] ?? ''));

        for (const state of choices) {
          buttons.splice(2, 0, [state || '静态面板', switchCommand((withSoul ? '星魂' : '') + state + (usingCone ? '光锥' : ''))]);
        }
      }
      if (usingCone || hasConeScenario(avatar, withSoul)) {
        buttons.splice(2, 0, [usingCone ? '关闭光锥' : '开启光锥', switchCommand(toggle(withSoul, withSet, !usingCone))]);
      }
    }
    if (game === 'sr' && hasEnhancedTable(avatar.id)) {
      const next = version === '强化' ? (avatar.enhanced ? '基础版' : '') : '强化';
      const target = supportQuery ? supportCommand(stance, next) : command(stance, team, next);
      const keep = inspection && comparison?.rows[inspection.index - 1]?.index;

      buttons.splice(1, 0, [next === '强化' ? '强化版' : '基础版', keep ? target.replace('伤害 ', '伤害' + keep + ' ') : target]);
      if (buttons.length > 10) {
        const helpIndex = buttons.findIndex(b => b[0] === '喵喵帮助');

        buttons.splice(helpIndex < 0 ? 9 : helpIndex, 1);
      }
    }
    if (typeof report !== 'string' && report.heals.length) {
      if (usingCone && hasHealingCone(avatar) && buttons.length < 9) {
        buttons.unshift([
          '光锥治疗',
          base +
            charName +
            version +
            (([1409, 1503].includes(avatar.id) || abundanceIds.has(avatar.id) || [1222, 1301].includes(avatar.id)) && stance.startsWith('星魂') ? '星魂' : '') +
            '光锥治疗量 ' +
            uid
        ]);
      }
      buttons.unshift([
        '治疗量',
        base +
          charName +
          version +
          (([1409, 1503].includes(avatar.id) || abundanceIds.has(avatar.id) || [1222, 1301].includes(avatar.id)) && stance.startsWith('星魂') ? '星魂' : '') +
          '治疗量 ' +
          uid
      ]);
    }
    if (avatar.id === 1224 && game === 'sr' && typeof report !== 'string') {
      const first = report.rows.findIndex(row => row.masterHit);

      if (!inspection && first >= 0) {
        buttons.splice(2, 0, ['附伤对比', indexed(first + 1)]);
      }
      if (master) {
        const without = avatar.cons === 1 ? stance.replace(/^星魂/, '') : stance;

        buttons.push(['取消师父', command(without, team).replace(recordArg, '')]);
      }
      for (const name of ['景元', '希儿', '布洛妮娅'].filter(x => x !== master).slice(0, 2)) {
        const target = command(stance, team).replace('伤害 ' + recordArg, '伤害 师父' + name + ' ');

        buttons.push(['师父' + name, target]);
      }
    }
    const rows = [buttons.slice(0, 3), buttons.slice(3, 6), buttons.slice(6, 10)].filter(row => row.length);

    if (typeof report === 'string') {
      return sendRows(event, false, rows, report);
    }
    if (guardQuery && !report.matrix && !report.dragon && !report.shield) {
      return sendRows(event, false, rows, '缺少防御力或护盾技能等级，请刷新公开面板。');
    }
    const aidView = !!guardQuery || !!supportQuery || (!!report.aid && !report.rows.length);
    const breakStats = report.burn ?? report.dance;

    const gains = aidView || guardQuery ? [] : rankGains(avatar, report, evaluate).filter(x => !inspection || x.index === inspection.index);
    const ranks = aidView || guardQuery ? [] : coneRanks(avatar, report, evaluate).filter(x => !inspection || x.index === inspection.index);

    return sendRows(
      event,
      renderComponentIsHtmlToBuffer(DamageCard, { data: { uid, avatar, report, inspection, comparison, aidView, ranks, gains } }),
      rows,
      [
        avatar.name +
          ' · ' +
          ([version + stance, team].filter(Boolean).join(' · ') || '静态面板') +
          (guardQuery ? guardKind : aidView ? '辅助效果' : '伤害估算'),
        ...((report.ice ?? report.matrix ?? report.dragon ?? report.debuff ?? report.destruction)?.lines.map(x => x.label + ' ' + x.value) ?? []),
        ...(report.dragon?.attacks.length
          ? ['同袍攻击 ' + report.dragon.comrade + ' · 基础值', ...report.dragon.attacks.map(x => x.label + ' ' + x.value)]
          : []),
        ...(report.aid?.effects.map(x => x.label + ' ' + x.value) ?? []),
        ...(aidView ? [] : ['目标 Lv.' + report.level]),
        ...gains.map(r => r.title + (game === 'sr' ? ' · 固定技能等级 0至6魂 ' : ' · 仅天赋加级 0/3/5命 ') + r.hits.map(v => v ?? '—').join(' / ')),
        ...ranks.map(r => r.title + ' · 叠影一至五 ' + r.hits.join(' / ')),
        ...report.allies.flatMap(a => [
          a.label + ' Lv.' + a.level + ' · 攻击 ' + Math.round(a.atk) + ' · 引爆基数 ' + Math.round(a.value),
          ...(a.amp ? [a.amp.label] : [])
        ]),
        ...report.notes,
        ...(report.weakness?.rows.map(
          r => r.label + ' · ' + r.amounts.map((amount, i) => '韧性 ' + report.weakness!.targets[i] + ' / ' + amount).join(' · ')
        ) ?? []),
        ...(report.weakTotals ? [(avatar.id === 1301 ? '含强化普攻' : '含终结技') + '直伤期望 · ' + report.weakTotals.join(' / ')] : []),
        ...(report.yukong
          ? ['攻击力', '暴击率', '暴击伤害'].map((label, i) => {
              const stat = [report.yukong?.attack, report.yukong?.rate, report.yukong?.cd][i];

              return '鸣弦号令 · ' + label + ' ' + (stat === undefined ? '—' : '+' + Number((stat * 100).toFixed(2)) + '%');
            })
          : []),
        ...(report.elation ?? report.harmony ?? []).map(x => x.label + ' ' + x.value),
        ...(breakStats?.sets
          ? [
              (breakStats.sets.planarName ?? '位面饰品') +
                ' · 击破特攻 +' +
                (breakStats.planar * 100).toFixed(1) +
                '% · 铁骑超击破无视防御 ' +
                (breakStats.ignore * 100).toFixed(1) +
                '%'
            ]
          : []),
        ...(report.burn ? ['完全燃烧 · 击破特攻 ' + (report.burn.total * 100).toFixed(2) + '%'] : []),
        ...(report.support
          ? [
              '指定队友行动提前 50%',
              '战技暴伤 ' + (report.support.crit === undefined ? '—' : (report.support.crit * 100).toFixed(2) + '%') + ' · ' + report.support.turns + ' 回合',
              report.support.label +
                ' · 谜诡满层 ' +
                (report.support.ult === undefined ? '—' : (report.support.ult * 100).toFixed(2) + '%') +
                ' · 回复战技点 ' +
                (report.support.points ?? '—')
            ]
          : []),
        ...report.coneEffects.map(x => x.label + ' ' + x.value),
        ...(report.shield
          ? [
              report.shield.title +
                ' Lv.' +
                report.shield.lv +
                ' · 单次护盾 ' +
                report.shield.value +
                (report.shield.cap ? ' · 叠加上限 ' + report.shield.cap : '')
            ]
          : []),
        ...(report.shield?.bingo ? ['宾果！每人补盾 ' + report.shield.bingo.each + ' · 最低盾目标合计 ' + report.shield.bingo.lowest] : []),
        ...(report.destruction?.lines.map(x => x.label + ' · ' + x.value) ?? []),
        ...report.heals.map(h => h.title + (h.lv ? ' Lv.' + h.lv : '') + ' +' + h.value),
        ...(inspection ? [inspection.summary] : []),
        ...report.totals.map(t => t.title + ' · 期望 ' + t.expected),
        ...(aidView ? [] : report.rows).map(
          (x, i) => i +
            1 +
            ' · ' +
            x.title +
            (x.contributions ? ' ' + x.contributions.map(a => a.name + ' ' + a.amount).join(' / ') : team ? ' 单人 ' + x.solo : '') +
            ' 期望 ' +
            x.expected +
            (x.trueDamage === undefined ? '' : ' · 含真伤 ' + x.trueDamage) +
            (x.superBreak === undefined ? '' : ' · 含超击破 ' + x.superBreak) +
            (x.dot ? ' · 不暴击' + (x.trigger ? ' · ' + x.trigger : '') : ' · 暴击 ' + x.critical)
        )
      ].join('\n')
    );
  }

  const buttons: [string, string][] = [update, list, gear];

  if (hasDamageTable(avatar.id)) {
    buttons.push(['伤害估算', base + charName + '伤害 ' + uid]);
  }
  const scene = await activeCover(coverKey(event, game, avatar.name)).catch(() => undefined);

  if (scene) {
    buttons.push(['配图列表', base + avatar.name + '面板图列表']);
  }
  buttons.push(help);

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(ProfileDetailCard, { data: { game, uid, avatar, scene, source } }),
    buttons,
    avatar.name + ' Lv.' + avatar.level + ' · UID ' + uid + '\n' + source + '\n' + (avatar.stats ?? []).map(x => x.name + '　' + x.value).join('\n')
  );
};
