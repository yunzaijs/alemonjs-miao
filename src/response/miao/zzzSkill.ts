import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import { artwork } from '@src/model/miao/materials.js';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { groups, levels, loadAgent, skillPage } from '@src/model/miao/zzzSkill';
import ZzzSkillCard from '@src/img/views/ZzzSkillCard';
import { sendRows } from './libraryReply';
type Button = [string, string];
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const g = miaoRouteRules.zzzSkill.exec(e.MessageText.trim())?.groups;

  if (!g) {
    return;
  }
  const help: Button = ['社区帮助', '/喵喵社区帮助'];
  const base = '/绝区零' + g.name;
  const cinema = /影画|命座|意象/.test(g.kind);
  const lv = levels(g.levels);

  if (!lv || (cinema && g.levels)) {
    return sendRows(
      event,
      false,
      [[[cinema ? '影画' : '默认等级', base + (cinema ? '影画' : '技能')], help]],
      cinema
        ? '影画请使用 第2页 翻页。'
        : '等级顺序\n普攻、闪避、支援、特殊、连携、核心技\n\n前五项填 1–12。\n核心技填 0–6 或 A–F。\n\n示例\n' + base + '技能 12.10.8.12.12.F'
    );
  }
  const agent = await loadAgent(g.name).catch(() => undefined);

  if (!agent) {
    return sendRows(event, false, [[help]], agent === null ? '未找到该代理人，请核对名称或简称。' : '代理人资料暂不可用，请稍后重试。');
  }
  const report = skillPage(agent.data, lv, cinema, Number(g.page ?? 1), !!g.boost);
  const profile = { name: report.name, full_name_mi18n: g.name, icon: '' };
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await prepare([profile], 'zzz');
  }
  const data = {
    ...report,
    middle: cinema && report.page === 2 ? artwork('zzz', 'cinema2', '#' + agent.data.id) : undefined,
    illustration: cinema
      ? artwork('zzz', report.page === 1 ? 'cinema1' : 'cinema3', '#' + agent.data.id)
      : artwork('zzz', 'button', ['basic', 'dodge', 'assist', 'special', 'chain', 'core'][report.page - 1]),
    version: agent.version,
    icon: profile.icon
  };
  const command = (boost: boolean) => base + (boost ? '潜能' : '') + '技能' + (g.levels ? ' ' + lv.join('.') : '');
  const actions: Button[][] = [];

  if (cinema) {
    actions.push([
      [report.page === 1 ? '后三阶' : '前三阶', base + '影画 第' + (report.page === 1 ? 2 : 1) + '页'],
      ['技能', base + '技能']
    ]);
  } else {
    const nav = groups.map((name, i) => [name, command(report.enhanced) + ' 第' + (i + 1) + '页'] as Button);

    actions.push(nav.slice(0, 3), nav.slice(3));
    const extra: Button[] = [['意象影画', base + '影画']];

    if (report.hasBoost) {
      extra.push([report.enhanced ? '基础形态' : '潜能激发', command(!report.enhanced) + ' 第' + report.page + '页']);
    }
    actions.push(extra);
  }
  actions.push([['攻略', base + '攻略all'], help]);
  const fallback = [
    report.name + ' · ' + report.section,
    ...report.items.map(x => [x.title, x.body, ...x.rates.map(r => r.label + ' ' + r.value)].join('\n'))
  ].join('\n');

  return sendRows(event, render(ZzzSkillCard, { data }), actions, fallback);
};
