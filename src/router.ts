import { roleHandlers } from './response/miao/roleHandlers';
import { planetRule, miaoRouteRules } from '@src/constants/mihoyo';
import { defineRouter, lazy } from 'alemonjs';

export default defineRouter([
  {
    // 局部中间件
    // 仅限消息和交互事件处理
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
    handler: lazy(() => import('@src/response/mw')),
    children: [
      { regular: miaoRouteRules.gallery, handler: lazy(() => import('@src/response/miao/gallery')) },
      { regular: miaoRouteRules.recipe, handler: lazy(() => import('@src/response/miao/recipe')) },
      { regular: miaoRouteRules.trialPull, handler: lazy(() => import('@src/response/miao/trialPull')) },
      { regular: miaoRouteRules.mapManage, handler: lazy(() => import('@src/response/miao/genShenMap')) },
      { regular: miaoRouteRules.growthGuide, handler: lazy(roleHandlers.growth) },
      { regular: miaoRouteRules.reload, handler: lazy(() => import('@src/response/miao/profileDetail')) },
      { regular: miaoRouteRules.panelCover, handler: lazy(() => import('@src/response/miao/panelCover')) },
      { regular: miaoRouteRules.enemyLevel, handler: lazy(() => import('@src/response/miao/enemyLevel')) },
      { regular: miaoRouteRules.panelHelp, handler: lazy(() => import('@src/response/miao/help')) },
      { regular: miaoRouteRules.signature, handler: lazy(roleHandlers.equipmentAlias) },
      { regular: miaoRouteRules.equipmentAlias, handler: lazy(roleHandlers.equipmentAlias) },
      { regular: miaoRouteRules.roleAlias, handler: lazy(() => import('@src/response/miao/roleAlias')) },
      { regular: miaoRouteRules.zzzShowcase, handler: lazy(() => import('@src/response/miao/zzzPanel')) },
      { regular: miaoRouteRules.zzzBatch, handler: lazy(() => import('@src/response/miao/zzzPanel')) },
      { regular: miaoRouteRules.zzzPanel, handler: lazy(() => import('@src/response/miao/zzzPanel')) },
      { regular: miaoRouteRules.zzzSkill, handler: lazy(() => import('@src/response/miao/zzzSkill')) },
      { regular: miaoRouteRules.gsRoleGuide, handler: lazy(roleHandlers.communityGuide) },
      { regular: miaoRouteRules.zzzGuide, handler: lazy(roleHandlers.communityGuide) },
      { regular: miaoRouteRules.poolHistory, handler: lazy(() => import('@src/response/miao/poolHistory')) },
      { regular: miaoRouteRules.zzzPools, handler: lazy(() => import('@src/response/miao/zzzPools')) },
      { regular: miaoRouteRules.exploreRank, handler: lazy(() => import('@src/response/miao/exploreRank')) },
      { regular: miaoRouteRules.zzzRank, handler: lazy(() => import('@src/response/miao/zzzRank')) },
      { regular: miaoRouteRules.voice, handler: lazy(roleHandlers.voice) },
      { regular: miaoRouteRules.rotation, handler: lazy(() => import('@src/response/miao/rotation')) },
      { regular: miaoRouteRules.gearSnapshot, handler: lazy(() => import('@src/response/miao/gearSnapshot')) },
      { regular: miaoRouteRules.srDragon, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.srShield, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.srMatrix, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.srSupport, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.srHealing, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.srWeaponDetail, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.roleSample, handler: lazy(roleHandlers.roleSample) },
      { regular: miaoRouteRules.weaponCompare, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.gearChange, handler: lazy(roleHandlers.profileDetail) },
      { regular: miaoRouteRules.profileBackup, handler: lazy(() => import('@src/response/miao/profileBackup')) },
      { regular: miaoRouteRules.quiz, handler: lazy(() => import('@src/response/miao/quiz')) },
      { regular: miaoRouteRules.domains, handler: lazy(() => import('@src/response/miao/domains')) },
      { regular: miaoRouteRules.simulator, handler: lazy(() => import('@src/response/miao/simulator')) },
      { regular: miaoRouteRules.enemyValues, handler: lazy(() => import('@src/response/miao/enemyValues')) },
      { regular: miaoRouteRules.archive, handler: lazy(() => import('@src/response/miao/archive')) },
      { regular: miaoRouteRules.theaterStage, handler: lazy(() => import('@src/response/miao/theaterStage')) },
      { regular: miaoRouteRules.filterHelp, handler: lazy(() => import('@src/response/miao/library')) },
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
        handler: lazy(roleHandlers.rankList)
      },
      {
        regular: miaoRouteRules.rankList,
        handler: lazy(roleHandlers.rankList)
      },
      // ─── 喵喵面板 ─────────────────────────────────
      {
        regular: miaoRouteRules.profileList,
        handler: lazy(roleHandlers.profileDetail)
      },
      {
        regular: miaoRouteRules.equipmentGrowth,
        handler: lazy(() => import('@src/response/miao/weaponWiki'))
      },
      {
        regular: miaoRouteRules.weaponWiki,
        handler: lazy(() => import('@src/response/miao/weaponWiki'))
      },
      {
        regular: miaoRouteRules.profileDetail,
        handler: lazy(roleHandlers.profileDetail)
      },
      // ─── 圣遗物列表 ───────────────────────────────
      {
        regular: miaoRouteRules.artifactList,
        handler: lazy(roleHandlers.profileDetail)
      },
      // ─── 社区样本统计 ────────────────────────────
      {
        regular: miaoRouteRules.tarotExchange,
        handler: lazy(() => import('@src/response/miao/tarotExchange'))
      },
      {
        regular: miaoRouteRules.constellationRates,
        handler: lazy(() => import('@src/response/miao/constellationRates'))
      },
      {
        regular: miaoRouteRules.abyssStat,
        handler: lazy(() => import('@src/response/miao/abyssUsage'))
      },
      {
        regular: miaoRouteRules.teamLane,
        handler: lazy(() => import('@src/response/miao/abyssTeams'))
      },
      {
        regular: miaoRouteRules.abyssTeams,
        handler: lazy(() => import('@src/response/miao/abyssTeams'))
      },
      {
        regular: miaoRouteRules.abyssUsage,
        handler: lazy(() => import('@src/response/miao/abyssUsage'))
      },
      {
        regular: miaoRouteRules.srGuide,
        handler: lazy(roleHandlers.atlas)
      },
      {
        regular: miaoRouteRules.updateMaterial,
        handler: lazy(roleHandlers.communityGuide)
      },
      {
        regular: miaoRouteRules.materialGuide,
        handler: lazy(roleHandlers.communityGuide)
      },
      {
        regular: miaoRouteRules.growthPrefix,
        handler: lazy(roleHandlers.growth)
      },
      {
        regular: miaoRouteRules.growth,
        handler: lazy(roleHandlers.growth)
      },
      { regular: miaoRouteRules.srPromotion, handler: lazy(roleHandlers.growth) },
      { regular: miaoRouteRules.growthHelp, handler: lazy(roleHandlers.growth) },
      {
        regular: miaoRouteRules.charWiki,
        handler: lazy(roleHandlers.atlas)
      },
      // ─── 抽卡记录与复刻统计 ─────────────────────────────
      { regular: miaoRouteRules.expectation, handler: lazy(() => import('@src/response/miao/expectation')) },
      { regular: miaoRouteRules.personalMaterials, handler: lazy(() => import('@src/response/miao/personalMaterials')) },
      { regular: miaoRouteRules.zzzGacha, handler: lazy(() => import('@src/response/miao/zzzGacha')) },
      { regular: miaoRouteRules.gachaSync, handler: lazy(() => import('@src/response/miao/gachaStat')) },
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
        regular: miaoRouteRules.rerun,
        handler: lazy(roleHandlers.banner)
      },
      {
        regular: miaoRouteRules.banner,
        handler: lazy(roleHandlers.banner)
      },
      // ─── 老婆/老公系统 ────────────────────────────
      {
        regular: miaoRouteRules.avatarWife,
        handler: lazy(() => import('@src/response/miao/randomAvatar'))
      },
      // ─── 角色素材 ─────────────────────────────────────
      {
        regular: miaoRouteRules.charMaterial,
        handler: lazy(roleHandlers.atlas)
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
        handler: lazy(roleHandlers.atlas)
      },
      { regular: miaoRouteRules.gsEstimate, handler: lazy(() => import('@src/response/miao/gsRoute')) },
      { regular: miaoRouteRules.srEstimate, handler: lazy(() => import('@src/response/miao/gsRoute')) },
      { regular: miaoRouteRules.zzzEstimate, handler: lazy(() => import('@src/response/miao/gsRoute')) },
      { regular: miaoRouteRules.bh3Estimate, handler: lazy(() => import('@src/response/miao/gsRoute')) },
      { regular: miaoRouteRules.gsAbyssGuide, handler: lazy(() => import('@src/response/miao/gsRoute')) },
      { regular: miaoRouteRules.gsRoute, handler: lazy(() => import('@src/response/miao/gsRoute')) },
      // ─── 地图资源查询 ────────────────────────────
      {
        regular: miaoRouteRules.genShenMap,
        handler: lazy(() => import('@src/response/miao/genShenMap'))
      }
    ]
  },
  // 常规路由优先。仅在角色别名命中后进入原处理器，未命中继续传递。
  {
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
    regular:
      /^[/!！#＃](?=.{1,128}$).*(?:图鉴|天赋|资料|技能|行迹|命座|命之座|星魂|素材|材料|面板|遗器|圣遗物|详细|详情|伤害|排名|排行|突破|培养|养成|计算|语音|攻略|统计|卡池|祈愿|最强|最高|极限|第一)/,
    handler: lazy(() => import('@src/response/miao/aliasQuery'))
  },
  // ─── 戳一戳 (notice 事件) ─────────────────────────
  {
    selects: ['notice.create', 'private.notice.create'],
    handler: lazy(() => import('@src/response/miao/randomAvatar'))
  }
]);
