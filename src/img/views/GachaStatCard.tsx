import React from 'react';
import type { GachaAnalysis } from '@src/model/miao/gachaLog.js';
import { Page, Metrics, Section, Face, Empty } from './CardKit.js';

export interface GachaStatCardData {
  uid: string;
  notice?: string;
  game: string;
  analyses: GachaAnalysis[];
  totalCount: number;
  totalFive: number;
  totalFour: number;
}

export default function GachaStatCard({ data: d }: { data: GachaStatCardData }) {
  return (
    <Page
      game={d.game}
      title={d.game === 'sr' ? '跃迁统计' : '祈愿统计'}
      tag='抽卡分析'
      kind='pools'
      uid={d.uid}
      meta={d.analyses.length ? d.notice : undefined}
    >
      <Metrics
        items={[
          ['累计抽数', d.totalCount],
          ['五星', d.totalFive],
          ['四星', d.totalFour]
        ]}
      />
      {d.analyses.map(a => (
        <Section key={a.gachaType} title={a.gachaTypeName} extra={(a.fiveStarCount > 12 ? '展示最近 12 个五星 · ' : '') + a.totalCount + ' 抽'}>
          <div className='paper'>
            <div className='pool-body'>
              <div
                className='donut'
                style={{
                  background:
                    'conic-gradient(#c69754 0 ' +
                    (100 * a.fiveStarCount) / (a.totalCount || 1) +
                    '%,#9881b3 0 ' +
                    (100 * (a.fiveStarCount + a.fourStarCount)) / (a.totalCount || 1) +
                    '%,#7c9ec2 0)'
                }}
              >
                <div>
                  <b>{a.fiveStarAvg || '—'}</b>
                  <small>平均出金</small>
                </div>
              </div>
              <div>
                {['五星', '四星', '三星'].map((l, i) => {
                  const n = [a.fiveStarCount, a.fourStarCount, a.threeStarCount][i];

                  return (
                    <div className='line' key={l}>
                      <i />
                      {l}
                      <b>{n}</b>
                      <small>{((100 * n) / (a.totalCount || 1)).toFixed(1)}%</small>
                    </div>
                  );
                })}
                <div className='row'>
                  当前已垫<b>{a.pityLabel} 抽</b>
                </div>
              </div>
            </div>
            <div className='pull-icons'>
              {a.fiveStarList.slice(0, 12).map((x, i) => (
                <div key={i}>
                  <Face game={d.game} name={x.name} src={x.faceImg} star={5} mark={x.partial ? '≥' + x.count : x.count} />
                  <small>{x.name}</small>
                </div>
              ))}
            </div>
          </div>
        </Section>
      ))}
      {!d.analyses.length && <Empty>{d.notice ?? '暂无抽卡统计'}</Empty>}
    </Page>
  );
}
