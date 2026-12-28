import React from 'react';
import type { GachaAnalysis } from '@src/model/miao/gachaLog.js';
import { Page, Metrics, Section, Face, Gauge, Empty } from './CardKit.js';

export interface GachaDetailCardData {
  uid: string;
  game: string;
  analysis: GachaAnalysis;
}

export default function GachaDetailCard({ data: { game, uid, analysis: a } }: { data: GachaDetailCardData }) {
  const max = game === 'gs' ? 90 : 80;

  return (
    <Page game={game} title={a.gachaTypeName} tag={game === 'sr' ? '跃迁记录' : '祈愿记录'} kind='pulls' uid={uid}>
      <Metrics
        items={[
          ['总抽数', a.totalCount],
          ['五星', a.fiveStarCount],
          ['四星', a.fourStarCount],
          ['已垫', a.pityCount],
          ['平均出金', a.fiveStarAvg || '—']
        ]}
      />
      <Section title='五星记录' extra='按时间倒序'>
        {a.fiveStarList.length ? (
          <div className='paper track'>
            {a.fiveStarList.map((x, i) => (
              <div className='line' key={i}>
                <time>{x.time.slice(0, 10)}</time>
                <Face name={x.name} src={x.faceImg} game={game} star={5} />
                <strong>{x.name}</strong>
                <Gauge value={x.count} max={max} />
                <b>{x.count} 抽</b>
              </div>
            ))}
          </div>
        ) : (
          <Empty>暂无五星记录</Empty>
        )}
      </Section>
    </Page>
  );
}
