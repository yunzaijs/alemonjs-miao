import { profileSource } from '@src/model/miao/profileSource';
import React from 'react';
import { Page, Section } from './CardKit.js';
import type { RankConfig } from '@src/model/miao/profileRank';

export interface AdminSettingsData {
  type: string;
  rank?: RankConfig;
  inGroup?: boolean;
}

export function settingsGroups({ type, rank, inGroup }: AdminSettingsData) {
  const state = inGroup ? '暂不可用' : '群内查看';
  const groups = [
    {
      key: 'profile',
      title: '角色面板',
      note: '公开展示柜',
      items: [
        ['原神', (profileSource('gs')?.name ?? 'Enka.Network') + ' · 需公开角色详情', '/原神面板'],
        ['星穹铁道', (profileSource('sr')?.name ?? 'Mihomo') + ' · 查看支援和展示角色', '/星铁面板'],
        ['面板手册', '装备评分、伤害估算与抽卡', '/喵喵面板帮助']
      ]
    },
    {
      key: 'rank',
      title: '群内排行',
      note: rank ? '当前群聊' : state,
      items: [
        ['排行开关', '仅机器人主人可开启或关闭', rank ? (rank.status === 0 ? '已开启' : '已关闭') : state],
        ['展示上限', '每个角色按评分或双暴分榜', rank ? '前 ' + rank.number + ' 名' : state],
        ['排行管理', '重置将清空本群角色榜单', '/喵喵管理帮助']
      ]
    },
    {
      key: 'sys',
      title: '系统与账号',
      note: '插件服务',
      items: [
        ['插件版本', '查看喵喵版本与功能入口', '/喵喵版本'],
        ['账号绑定', '登录与绑定由米游社账号中心管理', '/米游社帮助'],
        ['个人战绩', '前往米哈游总入口选择游戏', '/米哈游帮助']
      ]
    }
  ];

  return groups.filter(g => !type || g.key === type);
}

export default function AdminSettingsCard({ data }: { data: AdminSettingsData }) {
  const groups = settingsGroups(data);
  const section = groups.length === 1 ? groups[0] : undefined;

  return (
    <Page
      kind='settings'
      title={section ? '喵喵 · ' + section.title : '喵喵设置'}
      game='common'
      tag='只读概览'
      meta={section?.note ?? '面板来源 · 群排行状态 · 关联服务'}
      footer='/喵喵管理帮助　管理指令'
    >
      {groups.map(g => (
        <Section key={g.key} title={g.title} extra={g.note}>
          <div className='paper'>
            {g.items.map(([label, desc, value]) => (
              <div key={label} className='line'>
                <strong>{label}</strong>
                <span>{desc}</span>
                <em>{value}</em>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}
