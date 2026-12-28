import React from 'react';

import { Page, Section, Face, Gauge, Empty } from './CardKit.js';

export interface AbyssStatItem {
  name: string;
  element: string;
  rarity: number;
  faceImg?: string;
  holdRate: number;
  avgCons?: number;
  cons: number[]; // c0-c6 百分比
}
export interface AbyssStatCardData {
  title: string;
  version: string;
  update: string;
  list: AbyssStatItem[];
}

export default function AbyssStatCard({ data: d }: { data: AbyssStatCardData }) {
  const sorted = [...d.list].sort((a, b) => b.holdRate - a.holdRate);

  return (
    <Page title={d.title || '角色持有率'} tag='角色统计' kind='ownership' meta={d.version} footer={d.update} compact>
      {[5, 4].map(star => {
        const items = sorted.filter(x => x.rarity === star);

        return items.length ? (
          <Section key={star} title={star === 5 ? '五星角色' : '四星角色'} extra='持有率 / 平均命座'>
            <div className='ownership-grid'>
              {items.map(c => (
                <div className='paper' key={c.name}>
                  <Face name={c.name} star={star} src={c.faceImg} />
                  <div>
                    <div className='row'>
                      <strong>{c.name}</strong>
                      <b>{c.holdRate.toFixed(1)}%</b>
                    </div>
                    <Gauge value={c.holdRate} />
                    <small>{c.avgCons === undefined ? '暂无登场命座' : '平均 ' + c.avgCons.toFixed(1) + ' 命'}</small>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        ) : null;
      })}
      {!sorted.length && <Empty>暂无持有数据</Empty>}
    </Page>
  );
}
