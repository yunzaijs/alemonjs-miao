import { miaoRouteRules, planetRule } from './constants/mihoyo.js';
import { defineRouter, lazy } from 'alemonjs';

var router = defineRouter([
    {
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'],
        handler: lazy(() => import('./response/mw.js')),
        children: [
            { regular: miaoRouteRules.profileBackup, handler: lazy(() => import('./response/miao/profileBackup.js')) },
            { regular: miaoRouteRules.quiz, handler: lazy(() => import('./response/miao/quiz.js')) },
            { regular: miaoRouteRules.domains, handler: lazy(() => import('./response/miao/domains.js')) },
            { regular: miaoRouteRules.simulator, handler: lazy(() => import('./response/miao/simulator.js')) },
            { regular: miaoRouteRules.archive, handler: lazy(() => import('./response/miao/archive.js')) },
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
                handler: lazy(() => import('./response/miao/rankList.js'))
            },
            {
                regular: miaoRouteRules.rankList,
                handler: lazy(() => import('./response/miao/rankList.js'))
            },
            {
                regular: miaoRouteRules.profileList,
                handler: lazy(() => import('./response/miao/profileDetail.js'))
            },
            {
                regular: miaoRouteRules.weaponWiki,
                handler: lazy(() => import('./response/miao/weaponWiki.js'))
            },
            {
                regular: miaoRouteRules.profileDetail,
                handler: lazy(() => import('./response/miao/profileDetail.js'))
            },
            {
                regular: miaoRouteRules.artifactList,
                handler: lazy(() => import('./response/miao/profileDetail.js'))
            },
            {
                regular: miaoRouteRules.abyssStat,
                handler: lazy(() => import('./response/miao/abyssUsage.js'))
            },
            {
                regular: miaoRouteRules.abyssUsage,
                handler: lazy(() => import('./response/miao/abyssUsage.js'))
            },
            {
                regular: miaoRouteRules.srGuide,
                handler: lazy(() => import('./response/miao/atlas.js'))
            },
            {
                regular: miaoRouteRules.charWiki,
                handler: lazy(() => import('./response/miao/atlas.js'))
            },
            { regular: miaoRouteRules.expectation, handler: lazy(() => import('./response/miao/expectation.js')) },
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
                regular: miaoRouteRules.banner,
                handler: lazy(() => import('./response/miao/banner.js'))
            },
            {
                regular: miaoRouteRules.avatarWife,
                handler: lazy(() => import('./response/miao/randomAvatar.js'))
            },
            {
                regular: miaoRouteRules.charMaterial,
                handler: lazy(() => import('./response/miao/atlas.js'))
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
                handler: lazy(() => import('./response/miao/atlas.js'))
            },
            {
                regular: miaoRouteRules.genShenMap,
                handler: lazy(() => import('./response/miao/genShenMap.js'))
            }
        ]
    },
    {
        selects: ['notice.create', 'private.notice.create'],
        handler: lazy(() => import('./response/miao/randomAvatar.js'))
    }
]);

export { router as default };
