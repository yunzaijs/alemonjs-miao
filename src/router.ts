import { miaoRouteRules } from '@src/constants/mihoyo';
import { defineRouter, lazy } from 'alemonjs';

export default defineRouter([
  {
    // 局部中间件
    // 仅限消息和交互事件处理
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
    handler: lazy(() => import('@src/response/mw')),
    children: [
      {
        regular: miaoRouteRules.installMaterials,
        handler: lazy(() => import('@src/response/miao/installMaterials'))
      },
      // ─── 帮助 ──────────────────────────────────────
      {
        regular: miaoRouteRules.help,
        handler: lazy(() => import('@src/response/miao/help'))
      },
      // ─── 日历 ──────────────────────────────────────
      {
        regular: miaoRouteRules.calendar,
        handler: lazy(() => import('@src/response/miao/calendar'))
      },
      // ─── 排行 ─────────────────────────────────────
      {
        regular: miaoRouteRules.rankAdmin,
        handler: lazy(() => import('@src/response/miao/rankAdmin'))
      },
      {
        regular: miaoRouteRules.groupTop,
        handler: lazy(() => import('@src/response/miao/groupTop'))
      },
      {
        regular: miaoRouteRules.rankList,
        handler: lazy(() => import('@src/response/miao/rankList'))
      },
      // ─── 幻想真境剧诗 & 幽境危战 ─────────────────
      {
        regular: miaoRouteRules.roleCombat,
        handler: lazy(() => import('@src/response/miao/roleCombat'))
      },
      {
        regular: miaoRouteRules.hardChallenge,
        handler: lazy(() => import('@src/response/miao/hardChallenge'))
      },
      // ─── 喵喵面板 ─────────────────────────────────
      {
        regular: miaoRouteRules.profileList,
        handler: lazy(() => import('@src/response/miao/profileList'))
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
        handler: lazy(() => import('@src/response/miao/artifactList'))
      },
      // ─── 练度统计 ─────────────────────────────────
      {
        regular: miaoRouteRules.trainingStat,
        handler: lazy(() => import('@src/response/miao/trainingStat'))
      },
      // ─── 日常素材与角色统计优先匹配 ────────────────────────────
      {
        regular: miaoRouteRules.todayMaterial,
        handler: lazy(() => import('@src/response/miao/todayMaterial'))
      },
      {
        regular: miaoRouteRules.abyssStat,
        handler: lazy(() => import('@src/response/miao/abyssStat'))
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
        handler: lazy(() => import('@src/response/miao/charWiki'))
      },
      // ─── 角色攻略 ─────────────────────────────────
      {
        regular: miaoRouteRules.strategy,
        handler: lazy(() => import('@src/response/miao/strategy'))
      },
      // ─── 抽卡记录与复刻统计 ─────────────────────────────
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
      // ─── 深渊数据 ─────────────────────────────────
      {
        regular: miaoRouteRules.abyss,
        handler: lazy(() => import('@src/response/miao/abyss'))
      },
      // ─── 角色卡片 ─────────────────────────────────
      {
        regular: miaoRouteRules.avatarCard,
        handler: lazy(() => import('@src/response/miao/avatarCard'))
      },
      // ─── 老婆/老公系统 ────────────────────────────
      {
        regular: miaoRouteRules.avatarWife,
        handler: lazy(() => import('@src/response/miao/avatarWife'))
      },
      // ─── 面板图管理 ───────────────────────────────
      {
        regular: miaoRouteRules.profileImgManage,
        handler: lazy(() => import('@src/response/miao/profileImgManage'))
      },
      // ─── 武器列表 ─────────────────────────────────
      {
        regular: miaoRouteRules.weapon,
        handler: lazy(() => import('@src/response/miao/weapon'))
      },
      // ─── 角色素材 ─────────────────────────────────────
      {
        regular: miaoRouteRules.charMaterial,
        handler: lazy(() => import('@src/response/miao/charMaterial'))
      },
      // ─── 角色圣遗物评分 ──────────────────────────────
      {
        regular: miaoRouteRules.charArtis,
        handler: lazy(() => import('@src/response/miao/charArtis'))
      },
      // ─── 月谕圣牌 / 幻想卡片 ─────────────────────────
      {
        regular: miaoRouteRules.roleCard,
        handler: lazy(() => import('@src/response/miao/roleCard'))
      },
      // ─── 卡片 ─────────────────────────────────────
      {
        regular: miaoRouteRules.gameCard,
        handler: lazy(() => import('@src/response/miao/showUid'))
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
    handler: lazy(() => import('@src/response/miao/poke'))
  }
]);
