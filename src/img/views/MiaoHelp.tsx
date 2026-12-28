import React from 'react';

import { Page, Section } from './CardKit.js';

interface HelpItem {
  title: string;
  desc: string;
}
interface HelpGroup {
  group: string;
  list: HelpItem[];
}
const HELP_LIST: HelpGroup[] = [
  {
    group: '账号与面板',
    list: [
      { title: '/喵喵卡片', desc: '账号概览，也可用 /星铁卡片、/绝区零卡片' },
      { title: '/喵喵角色卡片', desc: '角色列表，可将喵喵换成游戏名' },
      { title: '/喵喵面板', desc: '查看面板列表，更新用 /喵喵更新面板' },
      { title: '/胡桃面板', desc: '查看角色面板、装备与评分' },
      { title: '/喵喵圣遗物列表', desc: '星铁使用 /星铁遗器列表' },
      { title: '/喵喵练度统计', desc: '星铁使用 /星铁练度统计' }
    ]
  },
  {
    group: '挑战与统计',
    list: [
      { title: '/喵喵深渊', desc: '上一期使用 /喵喵上期深渊' },
      { title: '/星铁混沌回忆', desc: '上一期使用 /星铁上期混沌回忆' },
      { title: '/喵喵幻想真境剧诗', desc: '查看演出记录和阵容' },
      { title: '/喵喵幽境危战', desc: '查看挑战记录' },
      { title: '/喵喵深渊使用率', desc: '也可用 /喵喵幽境危战使用率' },
      { title: '/喵喵角色持有率', desc: '查看深渊样本持有率与平均命座' }
    ]
  },
  {
    group: '图鉴与养成',
    list: [
      { title: '/胡桃图鉴', desc: '角色图鉴，也可用 /希儿图鉴' },
      { title: '/胡桃天赋', desc: '也可用 /胡桃命座、/胡桃资料' },
      { title: '/希儿行迹', desc: '也可用 /希儿星魂、/希儿素材' },
      { title: '/喵喵武器', desc: '可按星级筛选，如 /喵喵五星武器' },
      { title: '/喵喵天空之翼武器图鉴', desc: '查看武器资料' },
      { title: '/胡桃素材', desc: '查看角色培养材料' },
      { title: '/喵喵今日素材', desc: '也可用 /喵喵明日素材' },
      { title: '/喵喵日历', desc: '也可用 /星铁日历、/绝区零日历' },
      { title: '/喵喵霓裳花在哪里', desc: '查询地图资源位置' }
    ]
  },
  {
    group: '群排行与互动',
    list: [
      { title: '/胡桃排名', desc: '双爆排名用 /胡桃双爆排名' },
      { title: '/群最强胡桃', desc: '查看群内最高分角色面板' },
      { title: '/喵喵老婆', desc: '随机角色，也可用 /喵喵老公' },
      { title: '戳一戳', desc: '戳机器人发送随机角色卡片' }
    ]
  },
  {
    group: '抽卡与卡池',
    list: [
      { title: '/喵喵抽卡记录', desc: '星铁使用 /星铁抽卡记录' },
      { title: '/喵喵抽卡统计', desc: '星铁使用 /星铁抽卡统计' },
      { title: '/喵喵复刻统计', desc: '单角色使用 /胡桃复刻统计' }
    ]
  },
  {
    group: '管理与素材',
    list: [
      { title: '/喵喵排名开启', desc: '开启本群排名，限机器人主人' },
      { title: '/喵喵排名关闭', desc: '关闭本群排名，限机器人主人' },
      { title: '/喵喵排名重置', desc: '清空本群排名，限机器人主人' },
      { title: '/喵喵安装素材', desc: '查看可选素材，限机器人主人' },
      { title: '/喵喵设置', desc: '查看插件设置' },
      { title: '/喵喵上传胡桃面板图', desc: '删除用 /喵喵删除胡桃面板图1' },
      { title: '/喵喵帮助', desc: '查看指令，版本用 /喵喵版本' }
    ]
  }
];

export default function MiaoHelp() {
  return (
    <Page kind='guide' title='喵喵指令手册' game='common' tag='使用指南' meta='通用指令加「喵喵」，游戏名或角色名可直接查询'>
      {HELP_LIST.map((g, i) => (
        <Section key={g.group} title={g.group} extra={String(i + 1).padStart(2, '0')}>
          <div className='paper commands'>
            {g.list.map(x => (
              <div key={x.title}>
                <strong>{x.title}</strong>
                <small>{x.desc}</small>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}
