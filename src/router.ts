import { planetRule, miaoRouteRules } from '@src/constants/mihoyo';
import { defineRouter, lazy } from 'alemonjs';

export default defineRouter([
  {
    // 局部中间件
    // 仅限消息和交互事件处理
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
    handler: lazy(() => import('@src/response/mw')),
    children: [
      { regular: miaoRouteRules.profileBackup, handler: lazy(() => import('@src/response/miao/profileBackup')) },
      { regular: miaoRouteRules.quiz, handler: lazy(() => import('@src/response/miao/quiz')) },
      { regular: miaoRouteRules.domains, handler: lazy(() => import('@src/response/miao/domains')) },
      { regular: miaoRouteRules.simulator, handler: lazy(() => import('@src/response/miao/simulator')) },
      { regular: miaoRouteRules.archive, handler: lazy(() => import('@src/response/miao/archive')) },
      { regular: miaoRouteRules.library, handler: lazy(() => import('@src/response/miao/library')) },
      { regular: planetRule, handler: lazy(() => import('@src/response/miao/planet')) },
      {
        regular: miaoRouteRules.installMaterials,
        handler: lazy(() => import('@src/response/miao/installMaterials'))
      },
      // ─── 帮助 ──────────────────────────────────────
      {
        regular: miaoRouteRules.help,
        handler: lazy(() => import('@src/response/miao/help'))
      },
      // ─── 排行 ─────────────────────────────────────
      {
        regular: miaoRouteRules.rankAdmin,
        handler: lazy(() => import('@src/response/miao/rankAdmin'))
      },
      {
        regular: miaoRouteRules.groupTop,
        handler: lazy(() => import('@src/response/miao/rankList'))
      },
      {
        regular: miaoRouteRules.rankList,
        handler: lazy(() => import('@src/response/miao/rankList'))
      },
      // ─── 喵喵面板 ─────────────────────────────────
      {
        regular: miaoRouteRules.profileList,
        handler: lazy(() => import('@src/response/miao/profileDetail'))
      },
      {
        regular: miaoRouteRules.weaponWiki,
        handler: lazy(() => import('@src/response/miao/weaponWiki'))
      },
      {
        regular: miaoRouteRules.profileDetail,
        handler: lazy(() => import('@src/response/miao/profileDetail'))
      },
      // ─── 圣遗物列表 ───────────────────────────────
      {
        regular: miaoRouteRules.artifactList,
        handler: lazy(() => import('@src/response/miao/profileDetail'))
      },
      // ─── 社区样本统计 ────────────────────────────
      {
        regular: miaoRouteRules.abyssStat,
        handler: lazy(() => import('@src/response/miao/abyssUsage'))
      },
      {
        regular: miaoRouteRules.abyssUsage,
        handler: lazy(() => import('@src/response/miao/abyssUsage'))
      },
      {
        regular: miaoRouteRules.srGuide,
        handler: lazy(() => import('@src/response/miao/atlas'))
      },
      {
        regular: miaoRouteRules.charWiki,
        handler: lazy(() => import('@src/response/miao/atlas'))
      },
      // ─── 抽卡记录与复刻统计 ─────────────────────────────
      { regular: miaoRouteRules.expectation, handler: lazy(() => import('@src/response/miao/expectation')) },
      { regular: miaoRouteRules.gachaLink, handler: lazy(() => import('@src/response/miao/gachaStat')) },
      {
        regular: miaoRouteRules.gachaDetail,
        handler: lazy(() => import('@src/response/miao/gachaDetail'))
      },
      {
        regular: miaoRouteRules.gachaStat,
        handler: lazy(() => import('@src/response/miao/gachaStat'))
      },
      {
        regular: miaoRouteRules.banner,
        handler: lazy(() => import('@src/response/miao/banner'))
      },
      // ─── 老婆/老公系统 ────────────────────────────
      {
        regular: miaoRouteRules.avatarWife,
        handler: lazy(() => import('@src/response/miao/randomAvatar'))
      },
      // ─── 角色素材 ─────────────────────────────────────
      {
        regular: miaoRouteRules.charMaterial,
        handler: lazy(() => import('@src/response/miao/atlas'))
      },
      // ─── 版本信息 ─────────────────────────────────────
      {
        regular: miaoRouteRules.version,
        handler: lazy(() => import('@src/response/miao/version'))
      }, // ─── 管理员设置 ───────────────────────────────
      {
        regular: miaoRouteRules.admin,
        handler: lazy(() => import('@src/response/miao/admin'))
      },
      // ─── 图鉴查询（原神 & 星铁通用） ────────────
      {
        regular: miaoRouteRules.atlas,
        handler: lazy(() => import('@src/response/miao/atlas'))
      },
      // ─── 地图资源查询 ────────────────────────────
      {
        regular: miaoRouteRules.genShenMap,
        handler: lazy(() => import('@src/response/miao/genShenMap'))
      }
    ]
  },
  // ─── 戳一戳 (notice 事件) ─────────────────────────
  {
    selects: ['notice.create', 'private.notice.create'],
    handler: lazy(() => import('@src/response/miao/randomAvatar'))
  }
]);
