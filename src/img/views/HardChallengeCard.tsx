import React from 'react';

import { Page, Metrics, Section, Face, Empty } from './CardKit.js';

export interface HardChallengeAvatar {
  avatar_id: number;
  name: string;
  level: number;
  rarity: number;
  rank: number;
}
export interface HardChallengeBestAvatar {
  avatar_id: number;
  dps: number;
}
export interface HardChallengeMonster {
  level: number;
  icon: string;
  desc: string[];
}
export interface HardChallengeEntry {
  name: string;
  monster: HardChallengeMonster;
  second: number;
  avatars: HardChallengeAvatar[];
  best_avatars: HardChallengeBestAvatar[];
}
export interface HardChallengeBest {
  difficulty: number;
  second: number;
  has_data: boolean;
}
export interface HardChallengeSchedule {
  start_time: string;
  end_time: string;
}
export interface HardChallengeData {
  uid: string;
  has_data: boolean;
  best: HardChallengeBest;
  challs: HardChallengeEntry[];
  schedule: HardChallengeSchedule;
}
const DIFFICULTY_NAMES: Record<number, string> = {
  1: '普通',
  2: '进阶',
  3: '困难',
  4: '险恶',
  5: '无畏',
  6: '绝境'
};

const DIFFICULTY_ROMAN: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI'
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;

  if (m > 0) {
    return `${m}分${s}秒`;
  }

  return `${s}秒`;
}

function formatDps(dps: number): string {
  if (dps >= 10000) {
    return `${(dps / 10000).toFixed(1)}万`;
  }

  return String(dps);
}

// ─── 主组件 ──────────────────────────────────────────

export default function HardChallengeCard({ data }: { data: HardChallengeData }) {
  const diff = data.best?.difficulty ?? 0;
  const diffLabel = diff > 0 ? `${DIFFICULTY_ROMAN[diff] ?? diff} · ${DIFFICULTY_NAMES[diff] ?? '未知'}` : '未挑战';

  return (
    <Page
      kind='battle danger'
      title='幽境危战'
      uid={data.uid}
      tag='战绩回顾'
      meta={[data.schedule?.start_time, data.schedule?.end_time].filter(Boolean).join(' — ')}
    >
      {!data.has_data ? (
        <Empty>暂无挑战记录</Empty>
      ) : (
        <>
          <Metrics
            items={[
              ['最高难度', diffLabel],
              ['最佳用时', data.best?.has_data ? formatTime(data.best.second) : '—']
            ]}
          />
          {data.challs.map((c, i) => (
            <Section title={c.name} key={i} extra={formatTime(c.second)}>
              <div className='paper encounter'>
                <div className='boss'>
                  {c.monster?.icon && <img src={c.monster.icon} />}
                  <b>Lv.{c.monster?.level}</b>
                </div>
                <div>
                  <div className='party'>
                    {c.avatars.map(a => (
                      <div key={a.avatar_id}>
                        <Face name={a.name} star={a.rarity} mark={a.rank + '命'} />
                        <small>
                          {a.name} · {a.level}
                        </small>
                      </div>
                    ))}
                  </div>
                  {c.best_avatars?.map(a => (
                    <div className='row' key={a.avatar_id}>
                      <span>{c.avatars.find(x => x.avatar_id === a.avatar_id)?.name ?? '最佳表现'}</span>
                      <b>{formatDps(a.dps)} DPS</b>
                    </div>
                  ))}
                </div>
              </div>
            </Section>
          ))}
        </>
      )}
    </Page>
  );
}
