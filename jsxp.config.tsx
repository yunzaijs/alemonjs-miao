import AbyssStatCard from '@src/img/views/AbyssStatCard';
import AbyssUsageCard from '@src/img/views/AbyssUsageCard';
import AdminSettingsCard from '@src/img/views/AdminSettingsCard';
import ArtifactListCard from '@src/img/views/ArtifactListCard';
import { loadGsCharacter } from '@src/model/miao/gsData.js';
import AtlasCard from '@src/img/views/AtlasCard';
import AvatarCard from '@src/img/views/AvatarCard';
import BannerCard from '@src/img/views/BannerCard';
import CharMaterialCard from '@src/img/views/CharMaterialCard';
import CharWikiCard from '@src/img/views/CharWikiCard';
import GachaDetailCard from '@src/img/views/GachaDetailCard';
import GachaStatCard from '@src/img/views/GachaStatCard';
import GroupTopCard from '@src/img/views/GroupTopCard';
import MiaoHelp from '@src/img/views/MiaoHelp';
import ProfileDetailCard from '@src/img/views/ProfileDetailCard';
import ProfileListCard from '@src/img/views/ProfileListCard';
import RankListCard from '@src/img/views/RankListCard';
import { release } from '@src/model/miao/release';
import VersionCard from '@src/img/views/VersionCard';
import WeaponWikiCard from '@src/img/views/WeaponWikiCard';
import { defineConfig } from 'jsxp';
import React from 'react';

export default defineConfig({
  routes: {
    '/miao-help': {
      component: <MiaoHelp />
    },
    '/profile-list': {
      component: (
        <ProfileListCard
          data={{
            game: 'gs',
            uid: '100000001',
            nickname: '旅行者',
            level: 60,
            signature: '预览数据',
            updateTime: new Date().toLocaleString('zh-CN'),
            avatars: [
              {
                id: 10000002,
                name: '神里绫华',
                abbr: '绫华',
                element: '冰',
                level: 90,
                cons: 6,
                fetter: 10,
                rarity: 5,
                icon: '',
                sideIcon: '',
                weapon: { name: '雾切之回光', icon: '', level: 90, rarity: 5, affix: 1 }
              },
              {
                id: 10000046,
                name: '胡桃',
                abbr: '胡桃',
                element: '火',
                level: 90,
                cons: 1,
                fetter: 10,
                rarity: 5,
                icon: '',
                sideIcon: '',
                weapon: { name: '护摩之杖', icon: '', level: 90, rarity: 5, affix: 1 }
              },
              {
                id: 10000031,
                name: '菲谢尔',
                abbr: '皇女',
                element: '雷',
                level: 80,
                cons: 4,
                fetter: 10,
                rarity: 4,
                icon: '',
                sideIcon: ''
              }
            ]
          }}
        />
      )
    },
    '/profile-detail': {
      component: (
        <ProfileDetailCard
          data={{
            game: 'gs',
            uid: '100000001',
            avatar: {
              id: 10000002,
              name: '神里绫华',
              abbr: '绫华',
              element: '冰',
              level: 90,
              cons: 6,
              fetter: 10,
              rarity: 5,
              icon: '',
              sideIcon: '',
              weapon: { name: '雾切之回光', level: 90, icon: '', rarity: 5, affix: 1 },
              talent: { a: 10, e: 10, q: 10 },
              stats: [
                { name: '生命值上限', key: 'maxHp', value: '29345', base: '15552', plus: '13793' },
                { name: '攻击力', key: 'atk', value: '1985', base: '820', plus: '1165' },
                { name: '防御力', key: 'def', value: '915', base: '762', plus: '153' },
                { name: '元素精通', key: 'em', value: '42' },
                { name: '暴击率', key: 'critRate', value: '69.8%' },
                { name: '暴击伤害', key: 'critDmg', value: '252.4%' },
                { name: '元素充能效率', key: 'er', value: '120.0%' },
                { name: '冰元素伤害加成', key: 'cryoDmg', value: '61.6%' }
              ],
              artifacts: [
                {
                  pos: 1,
                  name: '追忆之注连',
                  setName: '追忆之注连',
                  icon: '',
                  rarity: 5,
                  level: 20,
                  mainKey: 'FIGHT_PROP_HP',
                  mainName: '生命值',
                  mainValue: '4780',
                  subStats: [
                    { key: 'critRate', name: '暴击率', value: '14.0%' },
                    { key: 'critDmg', name: '暴击伤害', value: '21.8%' },
                    { key: 'atk', name: '攻击力', value: '14.6%' },
                    { key: 'er', name: '元素充能', value: '5.8%' }
                  ]
                }
              ]
            }
          }}
        />
      )
    },
    '/abyss-stat': {
      component: (
        <AbyssStatCard
          data={{
            title: '角色持有率',
            version: '5.4',
            update: '2026-03-15',
            list: [
              { name: '纳西妲', element: '草', rarity: 5, holdRate: 72.5, avgCons: 0.8 },
              { name: '行秋', element: '水', rarity: 4, holdRate: 90.2, avgCons: 5.1 }
            ]
          }}
        />
      )
    },
    '/abyss-usage': {
      component: (
        <AbyssUsageCard
          data={{
            title: '深渊使用率',
            version: '5.4',
            update: '2026-03-15',
            list: [
              { name: '纳西妲', element: '草', rarity: 5, useRate: 85.3, rankClass: 's1' },
              { name: '芙宁娜', element: '水', rarity: 5, useRate: 78.1, rankClass: 's' },
              { name: '钟离', element: '岩', rarity: 5, useRate: 45.2, rankClass: 'a' }
            ]
          }}
        />
      )
    },
    '/admin-settings': {
      component: <AdminSettingsCard data={{ type: '' }} />
    },
    '/artifact-list': {
      component: (
        <ArtifactListCard
          data={{
            game: 'gs',
            uid: '100000001',
            avatars: [
              {
                id: 10000002,
                name: '神里绫华',
                abbr: '绫华',
                element: '冰',
                rarity: 5,
                level: 90,
                cons: 6,
                fetter: 10,
                icon: '',
                sideIcon: '',
                weapon: { name: '雾切之回光', icon: '', level: 90, rarity: 5, affix: 1 },
                artifacts: [
                  {
                    pos: 1,
                    name: '追忆之注连',
                    setName: '追忆之注连',
                    icon: '',
                    rarity: 5,
                    level: 20,
                    mainKey: 'FIGHT_PROP_HP',
                    mainName: '生命值',
                    mainValue: '4780',
                    subStats: [
                      { key: 'critRate', name: '暴击率', value: '14.0%' },
                      { key: 'critDmg', name: '暴击伤害', value: '21.8%' }
                    ]
                  }
                ]
              }
            ]
          }}
        />
      )
    },
    '/avatar-card': {
      component: (
        <AvatarCard
          data={{
            uid: '100000001',
            game: 'gs',
            title: '戳一戳',
            avatar: {
                id: 10000002,
                name: '神里绫华',
                element: '冰',
                fetter: 10,
                level: 90,
                rarity: 5,
                actived_constellation_num: 6,
                weapon: { id: 11505, name: '雾切之回光', type: 1, rarity: 5, level: 90, affix_level: 1, icon: '' },
                icon: '',
                image: ''
              }
          }}
        />
      )
    },
    '/banner': {
      component: (
        <BannerCard
          data={{
            title: '胡桃', through: '2024-10-30', page: '第 1 / 1 页', source: '示例档案', list: [], total: 2,
            single: { name: '胡桃', rarity: 5, records: [{ version: '5.1', start: '2024-10-29' }, { version: '4.1', start: '2023-09-27' }] }
          }}
        />
      )
    },
    '/char-material': {
      component: (
        <CharMaterialCard
          data={{
            gsData: loadGsCharacter('神里绫华') ?? undefined,
            name: '神里绫华',
            abbr: '绫华',
            element: '冰',
            rarity: 5,
            weaponType: '单手剑'
          }}
        />
      )
    },
    '/char-wiki': {
      component: (
        <CharWikiCard
          data={{
            gsData: loadGsCharacter('神里绫华') ?? undefined,
            name: '神里绫华',
            abbr: '绫华',
            element: '冰',
            rarity: 5,
            weaponType: '单手剑',
            mode: 'wiki'
          }}
        />
      )
    },
    '/gacha-detail': {
      component: (
        <GachaDetailCard
          data={{
            uid: '100000001',
            game: 'gs',
            analysis: {
              gachaType: 301,
              gachaTypeName: '角色活动祈愿',
              totalCount: 320,
              fiveStarCount: 4,
              fourStarCount: 32,
              threeStarCount: 284,
              pityCount: 45,
              fiveStarAvg: 71.7,
              samples: 3,
              bins: [0, 0, 0, 2, 1],
              best: 65,
              pityLabel: '45',
              fiveStarList: [
                { name: '纳西妲', partial: false, count: 78, time: '2026-03-10', rarity: 5 },
                { name: '芙宁娜', partial: false, count: 65, time: '2026-02-01', rarity: 5 }
              ]
            }
          }}
        />
      )
    },
    '/gacha-stat': {
      component: (
        <GachaStatCard
          data={{
            uid: '100000001',
            game: 'gs',
            analyses: [
              {
                gachaType: 301,
                gachaTypeName: '角色活动祈愿',
                totalCount: 320,
                fiveStarCount: 4,
                fourStarCount: 32,
                threeStarCount: 284,
                pityCount: 45,
                fiveStarAvg: 71.7,
              samples: 3,
              bins: [0, 0, 0, 2, 1],
              best: 65,
              pityLabel: '45',
                fiveStarList: []
              }
            ],
            totalCount: 500,
            totalFive: 6,
            totalFour: 50
          }}
        />
      )
    },
    '/group-top': {
      component: (
        <GroupTopCard
          data={{
            game: 'gs',
            uid: '100000001',
            avatar: {
              id: 10000002,
              name: '神里绫华',
              abbr: '绫华',
              element: '冰',
              rarity: 5,
              level: 90,
              cons: 6,
              fetter: 10,
              icon: '',
              sideIcon: '',
              weapon: { name: '雾切之回光', icon: '', level: 90, rarity: 5, affix: 1 }
            },
            rank: 1,
            type: 'mark'
          }}
        />
      )
    },
    '/rank-list': {
      component: (
        <RankListCard
          data={{
            game: 'gs',
            charName: '神里绫华',
            charElement: '冰',
            type: 'mark',
            entries: [
              { uid: '100000001', score: 252.4, rank: 1 },
              { uid: '100000002', score: 230.1, rank: 2 }
            ]
          }}
        />
      )
    },
    '/version': {
      component: (
        <VersionCard data={release} />
      )
    },
    '/weapon-wiki': {
      component: <WeaponWikiCard data={{ game: 'gs', name: '雾切之回光', type: '武器', icon: '', tags: ['五星', '单手剑'], effects: [], parts: [], info: null }} />
    },
    '/atlas': {
      component: (
        <AtlasCard
          data={{
            name: '胡桃',
            game: 'gs',
            gsData: loadGsCharacter('胡桃') ?? undefined,
            element: '火',
            rarity: 5,
            weaponType: '长柄武器'
          }}
        />
      )
    }
  }
});
