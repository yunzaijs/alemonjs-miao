import {
  currentPack,
  installed,
  installMaterials,
  checkMaterials,
  uninstallMaterials,
  materialSelection,
  bundled,
  keys,
  packs
} from '@src/model/miao/materials';
import { createEvent, EventsEnum, Format, getConfigValue, useMessage } from 'alemonjs';

export default async (e: EventsEnum) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage(event);
  const reply = (text: string) => {
    const format = Format.create();
    const md = Format.createMarkdown();

    md.addText(text);
    format.addMarkdown(md);

    return message.send({ format });
  };

  if (!event.IsMaster) {
    await reply('仅机器人主人可以管理素材。');

    return;
  }
  const [, action, arg = ''] = e.MessageText.trim().match(/(?:喵喵|miao)(安装|更新|检查|修复|卸载)素材\s*(.*)$/) ?? [];
  const choices = materialSelection(action, arg);

  if (!choices.length) {
    await reply(
      [
        '三游素材 · 已安装 ' + keys.filter(installed).length + ' 包',
        ...keys.map(key => {
          const p = installed(key) ? currentPack(key) : bundled(key);

          return packs[key].label + ' · ' + (installed(key) ? '已安装' : '未安装') + (p ? ' v' + p.version + ' · ' + p.size + ' MiB' : '');
        }),
        '例 /喵喵安装素材 原神 或 星铁装备、绝区零高清',
        '游戏名安装常规包，高清需单选，全部包含高清。',
        '/喵喵检查素材 · /喵喵修复素材 · /喵喵更新素材',
        '/喵喵卸载素材 星铁高清'
      ].join('\n')
    );

    return;
  }
  const config = getConfigValue<Record<string, { githubMirrors?: string[] }>>();
  const results: string[] = [];

  await reply('正在' + action + '素材，共 ' + choices.length + ' 包');
  for (const key of choices) {
    try {
      if (action === '检查') {
        results.push(await checkMaterials(key));
      } else if (action === '卸载') {
        results.push(await uninstallMaterials(key));
      } else {
        results.push(await installMaterials(key, config?.['alemonjs-miao']?.githubMirrors, action === '更新', action === '修复'));
      }
    } catch (error) {
      logger.error('[miao] 素材处理失败', error);
      results.push(packs[key].label + action + '失败' + (action === '检查' ? '，请修复该包' : '，请检查网络、清单及目录权限'));
    }
  }
  await reply(results.join('\n'));
};
