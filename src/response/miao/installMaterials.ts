import * as mhy from 'alemonjs-mhy';
import type { Transfer } from '@src/model/miao/materialMirrors';
import {
  currentPack,
  materialFailure,
  publishedPack,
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

type Button = [label: string, command: string];
const status: Button = ['素材状态', '/喵喵素材'];
const check: Button = ['检查素材', '/喵喵检查素材'];
const update: Button = ['更新素材', '/喵喵更新素材'];
const repair: Button = ['修复素材', '/喵喵修复素材'];

export function materialBubble(text: string, stage: 'denied' | 'menu' | 'progress' | 'result', action = '', arg = '', failed = false) {
  const format = Format.create().addText(text);

  if (stage === 'denied') {
    return format;
  }
  const rows: Button[][] = [];

  if (stage === 'menu') {
    rows.push(
      [
        ['装原神', '/喵喵安装素材 原神'],
        ['装星铁', '/喵喵安装素材 星铁']
      ],
      [
        ['装绝区零', '/喵喵安装素材 绝区零'],
        ['安装全部', '/喵喵安装素材 全部']
      ],
      [check, update],
      [repair, ['刷新状态', status[1]]]
    );
  } else if (stage === 'progress') {
    rows.push([status]);
  } else {
    const next: Button[] = [];
    const target = arg ? ' ' + arg : '';

    if (failed && action === '检查') {
      next.push(['修复异常', repair[1] + target]);
    } else if (failed && ['安装', '更新', '修复'].includes(action)) {
      next.push(['重试' + action, '/喵喵' + action + '素材' + target]);
    } else if (action === '安装' && ['原神', '星铁', '绝区零'].includes(arg)) {
      next.push(['加装高清', '/喵喵安装素材 ' + arg + '高清']);
    }
    next.push(status);
    rows.push(next, [check, update]);
  }
  const group = Format.createButtonGroup();

  for (const row of rows) {
    group.addRow();
    for (const [label, cmd] of row) {
      group.addButton(label, cmd, { type: 'command', autoEnter: true, style: 'blue', rawData: {} });
    }
  }
  format.addButtonGroup(group);

  return format;
}

export function transferText({ host, bytes, rate }: Transfer) {
  const source = host === 'github.com' ? 'GitHub 直连' : host;

  return bytes ? source + ' · ' + (bytes / 1048576).toFixed(2) + ' MiB · ' + (rate / 1048576).toFixed(2) + ' MiB/s' : source + ' · 正在连接';
}

export default async (e: EventsEnum) => {
  const shared = Reflect.get(mhy, 'handleMihoyoMaterials');

  if (typeof shared === 'function') {
    return shared(e);
  }
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage(event);
  const reply = (...args: Parameters<typeof materialBubble>) => message.send({ format: materialBubble(...args), replyId: event.MessageId });

  if (!event.IsMaster) {
    await reply('仅机器人主人可以管理素材。', 'denied');

    return;
  }
  const [, action, arg = ''] = e.MessageText.trim().match(/(?:喵喵|miao)(安装|更新|检查|修复|卸载)素材\s*(.*)$/) ?? [];
  const choices = materialSelection(action, arg);

  if (!choices.length) {
    await reply(
      [
        '三游素材 · 已安装 ' + keys.filter(installed).length + ' 包',
        ...keys.map(key => {
          const p = installed(key) ? currentPack(key) : (bundled(key) ?? publishedPack(key));

          return packs[key].label + ' · ' + (installed(key) ? '已安装' : '未安装') + (p ? ' v' + p.version + ' · ' + p.size + ' MiB' : '');
        }),
        '',
        '【按需安装】',
        '/喵喵安装素材 原神',
        '/喵喵安装素材 星铁装备',
        '/喵喵安装素材 绝区零高清',
        '游戏名安装常规包，高清需单选，全部包含高清。',
        '',
        '【维护】',
        '/喵喵检查素材',
        '/喵喵修复素材',
        '/喵喵更新素材',
        '/喵喵卸载素材 星铁高清'
      ].join('\n'),
      'menu'
    );

    return;
  }
  const config = getConfigValue<Record<string, { githubMirrors?: string[]; autoGithubMirrors?: boolean }>>();
  const results: string[] = [];

  const settings = config?.['alemonjs-miao'];
  let failed = false;
  let notices = 0;
  let nextNotice = Date.now() + 8000;
  let sending: Promise<unknown> | undefined;

  await reply('正在' + action + '素材，共 ' + choices.length + ' 包', 'progress');
  for (const key of choices) {
    try {
      if (action === '检查') {
        results.push(await checkMaterials(key));
      } else if (action === '卸载') {
        results.push(await uninstallMaterials(key));
      } else {
        let last: Transfer | undefined;
        const result = await installMaterials(key, settings?.githubMirrors, action === '更新', action === '修复', {
          automatic: settings?.autoGithubMirrors,
          report(progress) {
            last = progress;
            if (notices >= 2 || !progress.bytes || Date.now() < nextNotice) {
              return;
            }
            notices++;
            nextNotice = Date.now() + 30000;
            const text = '下载中 ' + (results.length + 1) + '/' + choices.length + ' · ' + packs[key].label + '\n' + transferText(progress);

            sending = Promise.resolve(sending)
              .then(() => reply(text, 'progress'))
              .catch(() => undefined);
          }
        });

        results.push(result + (last?.bytes ? '\n' + transferText(last) : ''));
      }
    } catch (error) {
      failed = true;
      logger.error('[miao] 素材处理失败', error);
      results.push(packs[key].label + action + '失败 · ' + materialFailure(error) + (action === '检查' ? '，请修复该包' : ''));
    }
  }
  await sending;
  await reply((results.length > 1 ? action + '完成 · ' + results.length + ' 个包\n\n' : '') + results.join('\n\n'), 'result', action, arg, failed);
};
