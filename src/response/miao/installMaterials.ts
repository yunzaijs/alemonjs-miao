import { currentPack, installed, installMaterials, keys, packs, type Pack } from '@src/model/miao/materials';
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
    await reply('仅机器人主人可以安装或更新素材。');

    return;
  }
  const update = e.MessageText.includes('更新素材');
  const arg = e.MessageText.split(/(?:安装|更新)素材/)
    .pop()
    ?.trim();
  const choices: Pack[] =
    update && !arg
      ? keys.filter(installed)
      : arg === '全部'
        ? keys
        : arg === '星铁'
          ? ['sr', 'icons']
          : keys.filter(k => k === arg || packs[k].label === arg || (arg === '原神' && k === 'gs'));

  if (!choices.length) {
    await reply(
      [
        '可选素材包',
        ...keys.map(k => {
          const pack = currentPack(k);
          const status = installed(k) ? pack.size + ' MiB · 已安装 v' + pack.version : '未安装 · 初版 ' + packs[k].size + ' MiB';

          return packs[k].label + ' · ' + status;
        }),
        '发送 /喵喵安装素材 原神头像',
        '发送 /喵喵更新素材 更新已安装的包',
        '也可指定 星铁头像、星铁图标、星铁 或 全部'
      ].join('\n')
    );

    return;
  }
  const config = getConfigValue<Record<string, { githubMirrors?: string[] }>>();
  const results: string[] = [];

  for (const key of choices) {
    if (update && installed(key)) {
      await reply('正在检查' + packs[key].label + '更新');
    } else if (!update && !installed(key)) {
      await reply('正在安装' + packs[key].label);
    }
    try {
      results.push(await installMaterials(key, config?.['alemonjs-miao']?.githubMirrors, update));
    } catch (error) {
      logger.error('[miao] 素材处理失败', error);
      results.push(packs[key].label + (update ? '更新失败，保留当前版本' : '安装失败') + '，请检查官方清单、镜像与目录权限');
    }
  }
  await reply(results.join('\n'));
};
