/**
 * 角色攻略 — 查看角色培养攻略
 * 命令: /胡桃攻略、/星铁希儿攻略
 */
import { miaoRouteRules } from '@src/constants/mihoyo';
import type { MiaoEvent } from '../mw.js';
import { createEvent, Format, useMessage } from 'alemonjs';

export default (e: MiaoEvent) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const [message] = useMessage(event);
  const text = e.MessageText;
  const game = e.miao?.game ?? 'gs';

  const charName = miaoRouteRules.strategy.exec(text)?.groups?.character;

  if (!charName) {
    const md = Format.createMarkdown();

    md.addText('请输入角色名，如: #胡桃攻略');

    const format = Format.create();

    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  logger.debug('[strategy] 进入', { charName, game });

  const format = Format.create();
  const md = Format.createMarkdown();

  md.addText('[攻略] 角色攻略功能暂未实现，敬请期待');
  format.addMarkdown(md);
  void message.send({ format });
};
