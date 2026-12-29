import React from 'react';

import { Page, Section, Face, Gauge, Empty } from './CardKit.js';

export interface AbyssStatItem {
  name: string;
  element: string;
  rarity: number;
  faceImg?: string;
  holdRate?: number;
  avgCons?: number;
}
export interface AbyssStatCardData {
  subject?: string;
  title: string;
  version: string;
  update: string;
  list: AbyssStatItem[];
  caption?: string;
  average?: boolean;
}

export default function AbyssStatCard({ data: d }: { data: AbyssStatCardData }) {
  return (
    <Page title={d.title} tag='社区样本' kind='ownership' meta={[d.version, d.caption].filter(Boolean).join(' · ')} footer={d.update} compact>
      <Section title={d.average ? '登场角色平均命座' : (d.subject ?? '深渊') + '样本持有率'} extra='命座仅统计登场角色'>
        <div className='ownership-grid'>
          {d.list.map(c => {
            const rate = c.holdRate === undefined ? '持有率未知' : c.holdRate.toFixed(1) + '%';
            const cons = c.avgCons === undefined ? '暂无登场命座' : c.avgCons.toFixed(1) + ' 命';

            return (
              <div className='paper' key={c.name}>
                <Face name={c.name} star={c.rarity} src={c.faceImg} />
                <div>
                  <div className='row'>
                    <strong>{c.name}</strong>
                    <b>{d.average ? cons : rate}</b>
                  </div>
                  <Gauge value={(d.average ? c.avgCons : c.holdRate) ?? 0} max={d.average ? 6 : 100} />
                  <small>{d.average ? '持有率 ' + (c.holdRate === undefined ? '—' : rate) : c.avgCons === undefined ? cons : '平均 ' + cons}</small>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
      {!d.list.length && <Empty>暂无统计数据</Empty>}
    </Page>
  );
}
