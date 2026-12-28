import React from 'react';

import { Page, Metrics, Section, Face, Empty } from './CardKit.js';

export interface CombatRound {
  avatars: Array<{
    avatar_id: number;
    avatar_type: number;
    name: string;
    element: string;
    level: number;
    rarity: number;
  }>;
  choice_cards: Array<{ name: string; desc: string }>;
  buffs: Array<{ name: string; desc: string }>;
  round_id: number;
  is_get_medal: boolean;
}
export interface CombatDetail {
  rounds_data: CombatRound[];
  detail_stat: {
    difficulty_id: number;
    max_round_id: number;
    avatar_bonus_num: number;
    rent_cnt: number;
  };
  backup_avatars: Array<{
    avatar_id: number;
    name: string;
    level: number;
    rarity: number;
  }>;
}
export interface CombatSchedule {
  start_time: number;
  end_time: number;
  schedule_type: number;
  schedule_id: number;
  start_date_time: { year: string; month: string; day: string };
  end_date_time: { year: string; month: string; day: string };
}
export interface CombatStat {
  difficulty_id: number;
  max_round_id: number;
  heresy_count: number;
  avatar_bonus_num: number;
  rent_cnt: number;
  coin_num: number;
}
export interface RoleCombatData {
  uid: string;
  has_data: boolean;
  has_detail_data: boolean;
  data: Array<{
    detail: CombatDetail;
    stat: CombatStat;
    schedule: CombatSchedule;
  }>;
}

export default function RoleCombatCard({ data: d }: { data: RoleCombatData }) {
  const run = d.has_data ? d.data?.[0] : null,
    s = run?.stat;
  const date = (t?: CombatSchedule['start_date_time']) => t && [t.year, t.month, t.day].join('.');

  return (
    <Page
      title='幻想真境剧诗'
      tag='演出记录'
      kind='battle theatre'
      uid={d.uid}
      meta={[date(run?.schedule?.start_date_time), date(run?.schedule?.end_date_time)].filter(Boolean).join(' — ')}
    >
      {!s ? (
        <Empty>暂无演出记录</Empty>
      ) : (
        <>
          <Metrics
            items={[
              ['演出进度', '第 ' + s.max_round_id + ' 幕'],
              ['奇遇', s.heresy_count],
              ['幻剧之花', s.coin_num]
            ]}
          />
          <div className='row playbill'>
            <span>角色增益 {s.avatar_bonus_num} 次</span>
            <span>借用角色 {s.rent_cnt} 次</span>
          </div>
          {d.has_detail_data ? (
            <Section title='演出阵容'>
              <div className='acts'>
                {run?.detail?.rounds_data?.map(r => (
                  <div key={r.round_id} className='paper'>
                    <h3>
                      第 {r.round_id} 幕 {r.is_get_medal && '✦'}
                    </h3>
                    <div className='party'>
                      {r.avatars.map(a => (
                        <Face key={a.avatar_id} name={a.name} star={a.rarity} mark={a.level} />
                      ))}
                    </div>
                    <small>{r.avatars.map(a => a.name).join(' · ')}</small>
                  </div>
                ))}
              </div>
            </Section>
          ) : (
            <Empty>未公开演出详情</Empty>
          )}
        </>
      )}
    </Page>
  );
}
