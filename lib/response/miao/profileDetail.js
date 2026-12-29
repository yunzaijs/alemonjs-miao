import { detonationControls } from '../../model/miao/dotSources.js';
import { hasTeamAmp, detonationOptions } from '../../model/miao/dotTeam.js';
import { inspectDamage } from '../../model/miao/damageIndex.js';
import { hasConeScenario } from '../../model/miao/coneBattle.js';
import { signatureAliases } from '../../model/miao/equipmentAlias.js';
import { activeCover, coverKey } from '../../model/miao/panelCover.js';
import { autoSnapshot } from '../../model/miao/gearSnapshot.js';
import { compareWeapons } from '../../model/miao/weaponCompare.js';
import WeaponCompareCard from '../../img/views/WeaponCompareCard.js';
import { simulateGear } from '../../model/miao/gearChange.js';
import GearChangeCard from '../../img/views/GearChangeCard.js';
import { reportArt } from '../../model/miao/report.js';
import ProfileListCard from '../../img/views/ProfileListCard.js';
import ArtifactListCard from '../../img/views/ArtifactListCard.js';
import { profileArt } from '../../model/miao/profileArt.js';
import DamageCard from '../../img/views/DamageCard.js';
import { targetLevel } from '../../model/miao/enemyLevel.js';
import { damage, stances, hasDamageTable } from '../../model/miao/damage.js';
import { missingUidReply, libraryReply, sendRows } from './libraryReply.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import ProfileDetailCard from '../../img/views/ProfileDetailCard.js';
import { fetchProfile } from '../../model/miao/enka.js';
import { createEvent } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

var profileDetail = async (e) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const game = e.miao?.game === 'sr' ? 'sr' : 'gs';
    const base = game === 'sr' ? '/星铁' : '/原神';
    const text = game === 'sr' && miaoRouteRules.srWeaponDetail.test(e.MessageText) ? e.MessageText.replace(/武器(?=[\d\s]*$)/, '伤害') : e.MessageText;
    const uid = text.match(/(\d{9,10})\s*$/)?.[1] ?? (await mhy.getUserMainUid(event.UserId, game));
    const help = ['面板帮助', '/喵喵面板帮助'];
    if (!uid) {
        return missingUidReply(event, game, 'profile');
    }
    const profileData = await fetchProfile(uid, game).catch(() => null);
    const list = ['面板列表', base + '面板 ' + uid];
    const equipment = game === 'sr' ? '遗器' : '圣遗物';
    const gear = [equipment + '总览', base + equipment + '列表 ' + uid];
    if (!profileData?.avatars.length) {
        return libraryReply(event, false, [list, help], '暂未获取到公开角色，请确认 UID 和游戏内展示设置。');
    }
    if (game === 'gs' && event.name.startsWith('private.') && miaoRouteRules.profileList.exec(text)?.groups?.refresh && !/\d{9,10}$/.test(text)) {
        await autoSnapshot(event, profileData, () => mhy.getUserMainUid(event.UserId, 'gs')).catch(() => undefined);
    }
    const compare = miaoRouteRules.weaponCompare.exec(text)?.groups;
    if (compare && game === 'gs') {
        const result = compareWeapons(profileData.avatars, compare.character, Number(compare.index ?? 1), Number(compare.page ?? 1), await targetLevel(event, game));
        if (typeof result === 'string') {
            return libraryReply(event, false, [list, help], result);
        }
        const [data] = await reportArt([result], game);
        const buttons = [];
        const command = base + data.name + '武器';
        const page = (n) => command + data.index + ' 第' + n + '页 ' + uid;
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
        return libraryReply(event, renderComponentIsHtmlToBuffer(WeaponCompareCard, { data: { ...data, uid } }), buttons, [data.name + ' · ' + data.title + ' · 目标 Lv.' + data.level + ' · 精一估算（仅部分被动）', ...data.items.map(x => x.name + ' ' + x.one)].join('\n'));
    }
    const change = miaoRouteRules.gearChange.exec(text)?.groups;
    if (change) {
        const result = simulateGear(game, profileData.avatars, change.character, change.changes, await targetLevel(event, game), await signatureAliases(event, text));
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
        return libraryReply(event, renderComponentIsHtmlToBuffer(GearChangeCard, { data: { ...data, uid } }), [['原面板', base + data.name + '面板 ' + uid], gear, list, help], fallback);
    }
    const detail = miaoRouteRules.profileDetail.exec(text)?.groups;
    const charName = detail?.character;
    if (!charName) {
        const artifacts = miaoRouteRules.artifactList.test(text);
        const avatars = await profileArt(profileData.avatars, game);
        const data = { ...profileData, uid, game, avatars };
        const choices = [];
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
        return sendRows(event, image, [choices, [artifacts ? list : gear, help]].filter(row => row.length), [base.slice(1) + ' · UID ' + uid, ...avatars.map(a => a.name + ' Lv.' + a.level)].join('\n'));
    }
    const matches = profileData.avatars.filter(a => a.name === charName || a.abbr === charName);
    if (matches.length !== 1) {
        return libraryReply(event, false, [list, help], '展示柜中没有唯一匹配的「' + charName + '」，可查询 ' + profileData.avatars.map(a => a.name).join('、'));
    }
    const calculate = !!detail && text.includes('伤害');
    const [avatar] = await profileArt(matches, game, !calculate);
    if (calculate) {
        const stance = (detail.stance ?? '').replace('队伍易伤后', '队伍易伤');
        const team = detail.team ?? '';
        const command = (mode, allies) => base + charName + (mode === '队伍易伤' ? '队伍易伤后' : mode) + '伤害 ' + (allies ? allies + ' ' : '') + uid;
        const report = damage(game === 'sr' ? 'sr' : 'gs', avatar, stance, team, profileData.avatars, await targetLevel(event, game));
        const indexed = (n) => command(stance, team).replace('伤害 ', '伤害' + n + ' ');
        const inspection = detail.index && typeof report !== 'string' ? inspectDamage(avatar, report, Number(detail.index), profileData.avatars) : undefined;
        if (typeof inspection === 'string') {
            return libraryReply(event, false, [['全部伤害', command(stance, team)], help], inspection);
        }
        const buttons = [
            ['角色面板', base + charName + '面板 ' + uid],
            ['喵喵帮助', '/喵喵帮助']
        ];
        const states = stances(avatar.id, avatar.cons).filter(state => {
            if (state === '队伍易伤') {
                return hasTeamAmp(team);
            }
            if (avatar.id === 1218 && avatar.cons === 6) {
                return ['烬煨1层', '烬煨3层', '烬煨5层', '烬煨9层', '满层结界'].includes(state) || stance.startsWith(state);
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
                }
                else {
                    modes.push((states.includes(current) ? current : '') + '光锥');
                }
            }
            else {
                modes.push('光锥');
            }
            if (avatar.id === 1102 && avatar.weapon?.name !== '于夜色中') {
                modes.push('再现光锥', '再现加速光锥');
            }
        }
        for (const mode of modes) {
            if (mode !== stance) {
                const label = isDebuff && usingCone ? (mode.endsWith('光锥') ? mode.slice(0, -2) || '清除易伤' : '关闭光锥') : mode;
                buttons.unshift([label || (team ? '基础状态' : '静态面板'), command(mode, team)]);
            }
        }
        if (game === 'sr' && avatar.id === 1005) {
            const options = detonationOptions(profileData.avatars);
            const controls = detonationControls(team, options);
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
            const toggles = allies.map((name) => [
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
            }
            else {
                buttons.unshift(['词条对比', indexed(1)]);
            }
        }
        const rows = [buttons.slice(0, 3), buttons.slice(3, 6), buttons.slice(6, 10)].filter(row => row.length);
        if (typeof report === 'string') {
            return sendRows(event, false, rows, report);
        }
        return sendRows(event, renderComponentIsHtmlToBuffer(DamageCard, { data: { uid, avatar, report, inspection } }), rows, [
            avatar.name + ' · ' + ([stance, team].filter(Boolean).join(' · ') || '静态面板') + '伤害估算',
            '目标 Lv.' + report.level,
            ...report.allies.flatMap(a => [
                a.label + ' Lv.' + a.level + ' · 攻击 ' + Math.round(a.atk) + ' · 引爆基数 ' + Math.round(a.value),
                ...(a.amp ? [a.amp.label] : [])
            ]),
            ...report.notes,
            ...(inspection ? [inspection.summary] : []),
            ...report.totals.map(t => t.title + ' · 期望 ' + t.expected),
            ...report.rows.map((x, i) => i +
                1 +
                ' · ' +
                x.title +
                (x.contributions ? ' ' + x.contributions.map(a => a.name + ' ' + a.amount).join(' / ') : team ? ' 单人 ' + x.solo : '') +
                ' 期望 ' +
                x.expected +
                (x.dot ? ' · 不暴击' + (x.trigger ? ' · ' + x.trigger : '') : ' · 暴击 ' + x.critical))
        ].join('\n'));
    }
    const buttons = [list, gear];
    if (hasDamageTable(avatar.id)) {
        buttons.push(['伤害估算', base + charName + '伤害 ' + uid]);
    }
    const scene = await activeCover(coverKey(event, game, avatar.name)).catch(() => undefined);
    if (scene) {
        buttons.push(['配图列表', base + avatar.name + '面板图列表']);
    }
    buttons.push(help);
    return libraryReply(event, renderComponentIsHtmlToBuffer(ProfileDetailCard, { data: { game, uid, avatar, scene } }), buttons, avatar.name + ' Lv.' + avatar.level + ' · UID ' + uid + '\n' + (avatar.stats ?? []).map(x => x.name + ' ' + x.value).join('　'));
};

export { profileDetail as default };
