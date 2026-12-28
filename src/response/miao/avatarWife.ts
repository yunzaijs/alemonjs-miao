/**
 * 老婆/老公系统 — 随机展示、设置、查询角色卡片
 * 命令: /喵喵老婆、/喵喵老公、/喵喵老婆设置xxx、/喵喵老婆列表
 */
import { cardAvatars } from '@src/model/miao/cardData';
import AvatarCard, { type AvatarCardData } from '@src/img/views/AvatarCard';
import type { MiaoEvent } from '../mw.js';
import { createEvent, Format, useMessage } from 'alemonjs';
import { getUserMainUid, queryMihoyoApi } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

const RELATION_MAP: Record<string, { keywords: string[]; type: number }> = {
  wife: { keywords: ['老婆', '媳妇', '妻子', '娘子', '宝贝'], type: 0 },
  husband: { keywords: ['老公', '丈夫', '夫君', '郎君', '死鬼'], type: 1 },
  gf: { keywords: ['女朋友', '女友', '女神', '女王', '女票'], type: 0 },
  bf: { keywords: ['男朋友', '男友', '男神', '男票'], type: 1 },
  daughter: { keywords: ['女儿', '闺女', '小宝贝'], type: 2 },
  son: { keywords: ['儿子', '犬子'], type: 3 }
};

interface RelationCfg {
  key: string;
  keywords: string[];
  type: number;
}

function findRelation(text: string): RelationCfg | undefined {
  for (const [key, cfg] of Object.entries(RELATION_MAP)) {
    if (cfg.keywords.some(k => text.includes(k))) {
      return { key, ...cfg };
    }
  }

  return undefined;
}

type WifeAction = 'card' | 'set' | 'add' | 'list' | 'photo';

function parseAction(text: string): { action: WifeAction; param: string } {
  if (/设置|选择|挑选|指定/.test(text)) {
    const param = text.replace(/^.*?(设置|选择|挑选|指定)\s*/, '').trim();

    return { action: 'set', param };
  }

  if (/添加/.test(text)) {
    const param = text.replace(/^.*?添加\s*/, '').trim();

    return { action: 'add', param };
  }

  if (/列表|是谁|是$|查询/.test(text)) {
    return { action: 'list', param: '' };
  }

  if (/照片|相片|写真|图像/.test(text)) {
    return { action: 'photo', param: '' };
  }

  return { action: 'card', param: '' };
}

export default async (e: MiaoEvent) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const [message] = useMessage(event);
  const userId = event.UserId;
  const text = e.MessageText;
  const game = e.miao?.game ?? 'gs';

  logger.debug('[avatarWife] 进入处理', { userId, text, game });

  const relation = findRelation(text);

  if (!relation) {
    logger.debug('[avatarWife] 未匹配到关系词，跳过');

    return;
  }

  const { action, param } = parseAction(text);

  logger.debug('[avatarWife] 解析结果', {
    relationKey: relation.key,
    action,
    param
  });

  switch (action) {
    case 'card':
    case 'photo': {
      logger.debug('[avatarWife] card/photo 分支，查询uid', { userId, game });
      const uid = await getUserMainUid(userId, game);

      logger.debug('[avatarWife] getUserMainUid 结果', { uid });

      if (!uid) {
        logger.debug('[avatarWife] uid为空，提示绑定');
        const format = Format.create();
        const md = Format.createMarkdown();

        md.addText('请先绑定UID后再查看角色');
        format.addMarkdown(md);
        void message.send({ format });

        return;
      }

      logger.debug('[avatarWife] 调用 queryMihoyoApi', {
        api: 'character',
        relationType: relation.type,
        action
      });
      const result = await queryMihoyoApi({
        userId,
        game,
        api: 'character'
      });

      logger.debug('[avatarWife] API 返回', {
        success: result.success,
        message: result.message,
        hasData: !!result.data
      });

      const format = Format.create();

      if (!result.success) {
        const md = Format.createMarkdown();

        md.addText(`[${relation.keywords[0]}] ${result.message}`);
        format.addMarkdown(md);
        void message.send({ format });

        return;
      }

      const avatars = cardAvatars(game, result.data);

      if (avatars.length === 0) {
        const md = Format.createMarkdown();

        md.addText('未获取到角色数据');
        format.addMarkdown(md);
        void message.send({ format });

        return;
      }

      // 根据 relationType 筛选性别偏好(简单按元素区分不准确，直接随机)
      const picked = avatars[Math.floor(Math.random() * avatars.length)];

      const cardData: AvatarCardData = {
        uid: result.uid ?? uid,
        game,
        title: relation.keywords[0],
        relation: relation.keywords[0],
        avatar: picked
      };

      const img = await renderComponentIsHtmlToBuffer(AvatarCard, { data: cardData });

      if (typeof img === 'boolean') {
        const md = Format.createMarkdown();

        md.addText(`你的${relation.keywords[0]}是 ${picked.name}`);
        format.addMarkdown(md);
      } else {
        format.addImage(img);
      }

      void message.send({ format });

      return;
    }

    case 'set':
    case 'add': {
      const format = Format.create();
      const md = Format.createMarkdown();

      md.addText(`${relation.keywords[0]}设置功能暂未开放，请直接发送 /喵喵${relation.keywords[0]} 随机一位角色`);
      format.addMarkdown(md);
      void message.send({ format });

      return;
    }

    case 'list': {
      const format = Format.create();
      const md = Format.createMarkdown();

      md.addText(`${relation.keywords[0]}列表功能暂未开放，请直接发送 /喵喵${relation.keywords[0]} 随机一位角色`);
      format.addMarkdown(md);
      void message.send({ format });
    }
  }
};
