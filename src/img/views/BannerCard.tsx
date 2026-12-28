import React from 'react';

import { Page, Face, Section, Gauge, Empty } from './CardKit.js';

export interface BannerRecord {
  version: string;
  phase: number; // 上半/下半 (1/2)
  name: string;
  element: string;
  rarity: number;
  faceImg?: string;
}
export interface BannerSingleData {
  mode: 'single';
  charName: string;
  element: string;
  rarity: number;
  faceImg?: string;
  records: { version: string; phase: number; daysSince: number }[];
}
export interface BannerAllData {
  mode: 'all';
  list: {
    name: string;
    element: string;
    rarity: number;
    faceImg?: string;
    upCount: number;
    lastVersion: string;
    daysSince: number;
  }[];
}

export type BannerCardData = BannerSingleData | BannerAllData;
export default function BannerCard({ data: d }: { data: BannerCardData }) {
  if (d.mode === 'single') {
    return (
      <Page
        title={d.charName}
        kind='return-log'
        tag='复刻记录'
        hero={<Face name={d.charName} src={d.faceImg} star={d.rarity} />}
        meta={d.element + ' · ' + d.rarity + ' 星'}
      >
        <Section title='历次祈愿' extra={d.records.length + ' 期'}>
          <div className='paper history'>
            {d.records.map((r, i) => (
              <div key={i} className='line'>
                <em>{r.version}</em>
                <b>{r.phase === 1 ? '上半期' : '下半期'}</b>
                <span>距今 {r.daysSince} 天</span>
              </div>
            ))}
          </div>
        </Section>
      </Page>
    );
  }
  const max = Math.max(1, ...d.list.map(x => x.daysSince));

  return (
    <Page title='角色复刻统计' tag='祈愿档案' kind='rerun' compact>
      <Section title='距上次登场' extra={d.list.length + ' 位角色'}>
        <div className='paper'>
          {d.list.map(c => (
            <div key={c.name} className='line'>
              <Face name={c.name} src={c.faceImg} star={c.rarity} />
              <div>
                <strong>{c.name}</strong>
                <small>
                  {c.lastVersion} · 累计 {c.upCount} 期
                </small>
              </div>
              <Gauge value={c.daysSince} max={max} />
              <b>{c.daysSince} 天</b>
            </div>
          ))}
        </div>
        {!d.list.length && <Empty>暂无复刻记录</Empty>}
      </Section>
    </Page>
  );
}
