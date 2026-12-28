import React from 'react';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
import { Page, Section, Face, Gauge, Metrics } from './CardKit.js';

export interface TrainingStatData {
  game: string;
  uid: string;
  nickname: string;
  avatars: ProfileAvatar[];
}
interface Props {
  data: TrainingStatData;
}
export default function TrainingStatCard({ data }: Props) {
  const { avatars, game, uid, nickname } = data;

  // 统计数据
  const total = avatars.length;
  const star5 = avatars.filter(a => a.rarity === 5).length;
  const star4 = avatars.filter(a => a.rarity === 4).length;
  const maxLevel = avatars.filter(a => a.level >= (game === 'sr' ? 80 : 90)).length;
  const maxCons = avatars.filter(a => a.cons >= 6).length;

  // 等级分布
  const levelBuckets = [
    ...(game === 'sr'
      ? [{ label: '80', count: maxLevel }]
      : [
          { label: '90', count: maxLevel },
          { label: '80-89', count: avatars.filter(a => a.level >= 80 && a.level < 90).length }
        ]),
    { label: '70-79', count: avatars.filter(a => a.level >= 70 && a.level < 80).length },
    { label: '60-69', count: avatars.filter(a => a.level >= 60 && a.level < 70).length },
    { label: '<60', count: avatars.filter(a => a.level < 60).length }
  ];

  // 命座分布
  const consBuckets = [0, 1, 2, 3, 4, 5, 6].map(c => ({
    label: `${game === 'sr' ? '星魂' : '命座'}${c}`,
    count: avatars.filter(a => a.cons === c).length
  }));

  // 元素分布
  const elemCounts: Record<string, number> = {};

  for (const av of avatars) {
    elemCounts[av.element] = (elemCounts[av.element] ?? 0) + 1;
  }

  const maxBucketVal = Math.max(...levelBuckets.map(b => b.count), 1);
  const maxConsVal = Math.max(...consBuckets.map(b => b.count), 1);
  const consLabel = game === 'sr' ? '星魂' : '命座';

  // 按等级降序 + 命座降序排列
  const sorted = [...avatars].sort((a, b) => {
    if (b.level !== a.level) {
      return b.level - a.level;
    }

    return b.cons - a.cons;
  });

  return (
    <Page game={game} kind='training' title='练度统计' tag='养成记录' uid={uid} meta={nickname}>
      <Metrics
        items={[
          ['角色', total],
          ['五星', star5],
          ['四星', star4],
          ['满级', maxLevel],
          ['满' + consLabel, maxCons]
        ]}
      />
      <div className='charts'>
        {[levelBuckets, consBuckets].map((bucket, i) => (
          <Section key={i} title={i ? consLabel + '分布' : '等级分布'}>
            <div className='paper'>
              {bucket.map(b => (
                <div className='bar' key={b.label}>
                  <span>{b.label}</span>
                  <Gauge value={b.count} max={i ? maxConsVal : maxBucketVal} />
                  <b>{b.count}</b>
                </div>
              ))}
            </div>
          </Section>
        ))}
      </div>
      <Section title='属性分布'>
        <div className='tags'>
          {Object.entries(elemCounts).map(([k, n]) => (
            <em key={k}>
              {k} · {n}
            </em>
          ))}
        </div>
      </Section>
      <Section title='培养明细' extra='等级 / 强化 / 装备'>
        <div className='paper'>
          {sorted.map(a => (
            <div key={a.id} className='line'>
              <Face name={a.name} game={game} src={a.icon} star={a.rarity} />
              <div>
                <strong>{a.name}</strong>
                {a.talent && (
                  <small>
                    {a.talent.a} / {a.talent.e} / {a.talent.q}
                  </small>
                )}
              </div>
              <div>
                <b>Lv.{a.level}</b>
                {game === 'gs' && a.fetter > 0 && <small>好感 {a.fetter}</small>}
              </div>
              <em>
                {consLabel} {a.cons}
              </em>
              <small>
                {a.weapon?.name ?? '—'} {a.weapon && 'Lv.' + a.weapon.level}
              </small>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
