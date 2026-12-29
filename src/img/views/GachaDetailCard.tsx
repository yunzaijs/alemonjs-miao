import { artwork } from '@src/model/miao/materials.js';
import { PullDistribution } from './PullDistribution';
import React from 'react';
import type { GachaAnalysis } from '@src/model/miao/gachaLog.js';
import { Page, Metrics, Section, Face, Gauge, Empty } from './CardKit.js';

export interface GachaDetailCardData {
  uid: string;
  notice?: string;
  page?: number;
  pages?: number;
  game: string;
  distribution?: boolean;
  analysis: GachaAnalysis;
}

export default function GachaDetailCard({ data: { game, uid, notice, page = 1, pages = 1, distribution, analysis: a } }: { data: GachaDetailCardData }) {
  const latest = a.fiveStarList[0];
  const gear = latest?.itemType === '武器' || latest?.itemType === '光锥';
  const hero = latest && (game === 'gs' || game === 'sr') ? artwork(game, gear ? 'weaponArt' : game === 'gs' ? 'gacha' : 'art', latest.name) : undefined;
  const max = [302, 12, 22].includes(a.gachaType) ? 80 : 90;

  return (
    <Page game={game} title={a.gachaTypeName} tag={game === 'sr' ? '跃迁记录' : '祈愿记录'} kind='pulls' uid={uid} meta={notice}>
      {hero && (
        <div className='paper' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 12 }}>
          <img src={hero} style={{ width: 300, height: 175, objectFit: 'contain' }} />
          <div>
            <small>本页最新五星</small>
            <h3>{latest.name}</h3>
          </div>
        </div>
      )}
      <Metrics
        items={[
          ['总抽数', a.totalCount],
          ['五星', a.fiveStarCount],
          ['四星', a.fourStarCount],
          ['已垫', a.pityLabel],
          ['平均出金', a.fiveStarAvg || '—']
        ]}
      />
      {distribution && <PullDistribution game={game} analysis={a} />}
      <Section title='五星记录' extra={pages > 1 ? '第 ' + page + ' / ' + pages + ' 页' : '按时间倒序'}>
        {a.fiveStarList.length ? (
          <div className='paper track'>
            {a.fiveStarList.map((x, i) => (
              <div className='line' key={i}>
                <time>{x.time.slice(0, 10)}</time>
                <Face name={x.name} src={x.faceImg} game={game} star={5} />
                <strong>{x.name}</strong>
                <Gauge value={x.count} max={max} />
                <b>
                  {x.partial ? '≥' : ''}
                  {x.count} 抽
                </b>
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
