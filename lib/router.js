import { roleHandlers } from './response/miao/roleHandlers.js';
import { miaoRouteRules, planetRule } from './constants/mihoyo.js';
import { defineRouter, lazy } from 'alemonjs';

var router = defineRouter([
    {
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
        handler: lazy(() => import('./response/mw.js')),
        children: [
            { regular: miaoRouteRules.panelCover, handler: lazy(() => import('./response/miao/panelCover.js')) },
            { regular: miaoRouteRules.enemyLevel, handler: lazy(() => import('./response/miao/enemyLevel.js')) },
            { regular: miaoRouteRules.panelHelp, handler: lazy(() => import('./response/miao/help.js')) },
            { regular: miaoRouteRules.signature, handler: lazy(roleHandlers.equipmentAlias) },
            { regular: miaoRouteRules.equipmentAlias, handler: lazy(roleHandlers.equipmentAlias) },
            { regular: miaoRouteRules.roleAlias, handler: lazy(() => import('./response/miao/roleAlias.js')) },
            { regular: miaoRouteRules.zzzShowcase, handler: lazy(() => import('./response/miao/zzzPanel.js')) },
            { regular: miaoRouteRules.zzzBatch, handler: lazy(() => import('./response/miao/zzzPanel.js')) },
            { regular: miaoRouteRules.zzzPanel, handler: lazy(() => import('./response/miao/zzzPanel.js')) },
            { regular: miaoRouteRules.zzzSkill, handler: lazy(() => import('./response/miao/zzzSkill.js')) },
            { regular: miaoRouteRules.gsRoleGuide, handler: lazy(roleHandlers.communityGuide) },
            { regular: miaoRouteRules.zzzGuide, handler: lazy(roleHandlers.communityGuide) },
            { regular: miaoRouteRules.poolHistory, handler: lazy(() => import('./response/miao/poolHistory.js')) },
            { regular: miaoRouteRules.zzzPools, handler: lazy(() => import('./response/miao/zzzPools.js')) },
            { regular: miaoRouteRules.zzzRank, handler: lazy(() => import('./response/miao/zzzRank.js')) },
            { regular: miaoRouteRules.voice, handler: lazy(roleHandlers.voice) },
            { regular: miaoRouteRules.gearSnapshot, handler: lazy(() => import('./response/miao/gearSnapshot.js')) },
            { regular: miaoRouteRules.srDragon, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.srShield, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.srMatrix, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.srSupport, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.srHealing, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.srWeaponDetail, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.roleSample, handler: lazy(roleHandlers.roleSample) },
            { regular: miaoRouteRules.weaponCompare, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.gearChange, handler: lazy(roleHandlers.profileDetail) },
            { regular: miaoRouteRules.profileBackup, handler: lazy(() => import('./response/miao/profileBackup.js')) },
            { regular: miaoRouteRules.quiz, handler: lazy(() => import('./response/miao/quiz.js')) },
            { regular: miaoRouteRules.domains, handler: lazy(() => import('./response/miao/domains.js')) },
            { regular: miaoRouteRules.simulator, handler: lazy(() => import('./response/miao/simulator.js')) },
            { regular: miaoRouteRules.archive, handler: lazy(() => import('./response/miao/archive.js')) },
            { regular: miaoRouteRules.theaterStage, handler: lazy(() => import('./response/miao/theaterStage.js')) },
            { regular: miaoRouteRules.filterHelp, handler: lazy(() => import('./response/miao/library.js')) },
            { regular: miaoRouteRules.library, handler: lazy(() => import('./response/miao/library.js')) },
            { regular: planetRule, handler: lazy(() => import('./response/miao/planet.js')) },
            {
                regular: miaoRouteRules.installMaterials,
                handler: lazy(() => import('./response/miao/installMaterials.js'))
            },
            {
                regular: miaoRouteRules.help,
                handler: lazy(() => import('./response/miao/help.js'))
            },
            {
                regular: miaoRouteRules.rankAdmin,
                handler: lazy(() => import('./response/miao/rankAdmin.js'))
            },
            {
                regular: miaoRouteRules.groupTop,
                handler: lazy(roleHandlers.rankList)
            },
            {
                regular: miaoRouteRules.rankList,
                handler: lazy(roleHandlers.rankList)
            },
            {
                regular: miaoRouteRules.profileList,
                handler: lazy(roleHandlers.profileDetail)
            },
            {
                regular: miaoRouteRules.equipmentGrowth,
                handler: lazy(() => import('./response/miao/weaponWiki.js'))
            },
            {
                regular: miaoRouteRules.weaponWiki,
                handler: lazy(() => import('./response/miao/weaponWiki.js'))
            },
            {
                regular: miaoRouteRules.profileDetail,
                handler: lazy(roleHandlers.profileDetail)
            },
            {
                regular: miaoRouteRules.artifactList,
                handler: lazy(roleHandlers.profileDetail)
            },
            {
                regular: miaoRouteRules.tarotExchange,
                handler: lazy(() => import('./response/miao/tarotExchange.js'))
            },
            {
                regular: miaoRouteRules.constellationRates,
                handler: lazy(() => import('./response/miao/constellationRates.js'))
            },
            {
                regular: miaoRouteRules.abyssStat,
                handler: lazy(() => import('./response/miao/abyssUsage.js'))
            },
            {
                regular: miaoRouteRules.teamLane,
                handler: lazy(() => import('./response/miao/abyssTeams.js'))
            },
            {
                regular: miaoRouteRules.abyssTeams,
                handler: lazy(() => import('./response/miao/abyssTeams.js'))
            },
            {
                regular: miaoRouteRules.abyssUsage,
                handler: lazy(() => import('./response/miao/abyssUsage.js'))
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
            { regular: miaoRouteRules.expectation, handler: lazy(() => import('./response/miao/expectation.js')) },
            { regular: miaoRouteRules.zzzGacha, handler: lazy(() => import('./response/miao/zzzGacha.js')) },
            { regular: miaoRouteRules.gachaSync, handler: lazy(() => import('./response/miao/gachaStat.js')) },
            { regular: miaoRouteRules.gachaLink, handler: lazy(() => import('./response/miao/gachaStat.js')) },
            {
                regular: miaoRouteRules.gachaDetail,
                handler: lazy(() => import('./response/miao/gachaDetail.js'))
            },
            {
                regular: miaoRouteRules.gachaStat,
                handler: lazy(() => import('./response/miao/gachaStat.js'))
            },
            {
                regular: miaoRouteRules.rerun,
                handler: lazy(roleHandlers.banner)
            },
            {
                regular: miaoRouteRules.banner,
                handler: lazy(roleHandlers.banner)
            },
            {
                regular: miaoRouteRules.avatarWife,
                handler: lazy(() => import('./response/miao/randomAvatar.js'))
            },
            {
                regular: miaoRouteRules.charMaterial,
                handler: lazy(roleHandlers.atlas)
            },
            {
                regular: miaoRouteRules.version,
                handler: lazy(() => import('./response/miao/version.js'))
            },
            {
                regular: miaoRouteRules.admin,
                handler: lazy(() => import('./response/miao/admin.js'))
            },
            {
                regular: miaoRouteRules.atlas,
                handler: lazy(roleHandlers.atlas)
            },
            { regular: miaoRouteRules.gsEstimate, handler: lazy(() => import('./response/miao/gsRoute.js')) },
            { regular: miaoRouteRules.srEstimate, handler: lazy(() => import('./response/miao/gsRoute.js')) },
            { regular: miaoRouteRules.zzzEstimate, handler: lazy(() => import('./response/miao/gsRoute.js')) },
            { regular: miaoRouteRules.bh3Estimate, handler: lazy(() => import('./response/miao/gsRoute.js')) },
            { regular: miaoRouteRules.gsAbyssGuide, handler: lazy(() => import('./response/miao/gsRoute.js')) },
            { regular: miaoRouteRules.gsRoute, handler: lazy(() => import('./response/miao/gsRoute.js')) },
            {
                regular: miaoRouteRules.genShenMap,
                handler: lazy(() => import('./response/miao/genShenMap.js'))
            }
        ]
    },
    {
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
        regular: /^[/!！#＃](?=.{1,128}$).*(?:图鉴|天赋|资料|技能|行迹|命座|命之座|星魂|素材|材料|面板|遗器|圣遗物|详细|详情|伤害|排名|排行|突破|培养|养成|计算|语音|攻略|统计|卡池|祈愿|最强|最高|极限|第一)/,
        handler: lazy(() => import('./response/miao/aliasQuery.js'))
    },
    {
        selects: ['notice.create', 'private.notice.create'],
        handler: lazy(() => import('./response/miao/randomAvatar.js'))
    }
]);

export { router as default };
