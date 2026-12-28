import dayjs from 'dayjs';
import React from 'react';

import { Page, Section, Metrics, Face, Empty } from './CardKit.js';

interface AbyssAvatar {
  id: number;
  icon: string;
  rarity: number;
  level: number;
  value: number;
}
interface AbyssBattleAvatar {
  name?: string;
  id: number;
  icon: string;
  rarity: number;
  level: number;
}
interface AbyssBattle {
  index: number;
  timestamp: string;
  avatars: AbyssBattleAvatar[];
}
interface AbyssLevel {
  index: number;
  star: number;
  max_star: number;
  battles: AbyssBattle[];
}
interface AbyssFloor {
  name?: string;
  rounds?: number;
  index: number;
  icon: string;
  is_unlock: boolean;
  settle_time: string;
  star: number;
  max_star: number;
  levels: AbyssLevel[];
}
export interface AbyssData {
  uid: string;
  game: string;
  schedule_id: number;
  start_time: string;
  end_time: string;
  total_battle_times: number;
  total_win_times: number;
  max_floor: string;
  total_star: number;
  is_unlock: boolean;
  reveal_rank: AbyssAvatar[];
  damage_rank: AbyssAvatar[];
  take_damage_rank: AbyssAvatar[];
  defeat_rank: AbyssAvatar[];
  energy_skill_rank: AbyssAvatar[];
  normal_skill_rank: AbyssAvatar[];
  floors: AbyssFloor[];
  period: string;
}
export default function AbyssCard({ data }: { data: AbyssData }) {
  const gameLabel = data.game === 'sr' ? '混沌回忆' : '深渊';
  const statList = [
    { title: '最强一击', avatar: data.damage_rank?.[0] },
    { title: '最多击破', avatar: data.defeat_rank?.[0] },
    { title: '最高承伤', avatar: data.take_damage_rank?.[0] },
    { title: '元素战技', avatar: data.normal_skill_rank?.[0] },
    { title: '元素爆发', avatar: data.energy_skill_rank?.[0] }
  ];

  // 只显示最近的几层(通常是9-12层或11-12层)
  const displayFloors = (data.floors ?? []).filter(f => f.levels?.length > 0).slice(-4);

  return (
    <Page game={data.game} title={gameLabel} tag='挑战回顾' uid={data.uid} kind='battle abyss' meta={data.period}>
      <Metrics
        items={[
          ['最深进度', data.max_floor],
          ['获得星数', data.total_star],
          ['战斗次数', data.total_battle_times],
          data.game === 'sr' ? ['挑战层数', data.floors?.length ?? 0] : ['胜利次数', data.total_win_times]
        ]}
      />
      {statList.some(s => s.avatar) && (
        <div className='heroes'>
          {statList.map(
            s => s.avatar && (
                <div key={s.title}>
                  <Face game={data.game} name='' src={s.avatar.icon} star={s.avatar.rarity} />
                  <small>{s.title}</small>
                  <b>{s.avatar.value}</b>
                </div>
              )
          )}
        </div>
      )}
      {displayFloors.map(f => (
        <Section key={f.index} title={f.name ?? '第 ' + f.index + ' 层'} extra={f.star + ' / ' + f.max_star + ' 星'}>
          <div className='paper floors'>
            {f.levels.map(l => (
              <div key={l.index} className='line'>
                <div>
                  <b>{f.rounds !== undefined ? f.rounds + ' 轮' : '第 ' + l.index + ' 间'}</b>
                  <small>
                    {'★'.repeat(l.star)}
                    {'☆'.repeat(Math.max(0, l.max_star - l.star))}
                  </small>
                </div>
                {l.battles.map(b => (
                  <div key={b.index}>
                    <div className='party'>
                      {b.avatars.map(a => (
                        <Face key={a.id} name={a.name ?? ''} game={data.game} src={a.icon} mark={a.level} star={a.rarity} />
                      ))}
                    </div>
                    <small>{/^\d{10}$/.test(b.timestamp) ? dayjs.unix(Number(b.timestamp)).format('MM-DD HH:mm') : b.timestamp}</small>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Section>
      ))}
      {!displayFloors.length && <Empty>暂无挑战楼层记录</Empty>}
    </Page>
  );
}
