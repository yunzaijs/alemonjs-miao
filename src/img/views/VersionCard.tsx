import React from 'react';

import { Page, Section } from './CardKit.js';

export interface VersionCardData {
  name: string;
  version: string;
  author: string;
  description: string;
}
const COMMAND_LIST = [
  { cmd: '/喵喵帮助', desc: '查看帮助菜单' },
  { cmd: '/胡桃面板', desc: '查看角色面板详情' },
  { cmd: '/喵喵更新面板', desc: '更新面板数据' },
  { cmd: '/胡桃天赋', desc: '查看角色天赋信息' },
  { cmd: '/胡桃命座', desc: '查看角色命座信息' },
  { cmd: '/胡桃资料', desc: '查看角色基础资料' },
  { cmd: '/喵喵圣遗物列表', desc: '查看圣遗物总览' },
  { cmd: '/喵喵练度统计', desc: '查看角色练度统计' },
  { cmd: '/喵喵深渊', desc: '查看深渊战绩' },
  { cmd: '/喵喵武器', desc: '查看武器列表' },
  { cmd: '/喵喵角色卡片', desc: '查看角色卡片' },
  { cmd: '/喵喵日历', desc: '查看活动日历' },
  { cmd: '/喵喵设置', desc: '管理插件设置' }
];

export default function VersionCard({ data: d }: { data: VersionCardData }) {
  return (
    <Page kind='version' game='common' title={d.name} tag='版本信息' meta={d.author}>
      <div className='paper release'>
        <b>{d.version}</b>
        <p>{d.description}</p>
      </div>
      <Section title='指令索引'>
        <div className='index'>
          {COMMAND_LIST.map(c => (
            <div key={c.cmd}>
              <strong>{c.cmd.replace('xxx', '角色名')}</strong>
              <span>{c.desc}</span>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
