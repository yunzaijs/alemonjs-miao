import React from 'react';
import { Page, Face, Section } from './CardKit.js';
import type { BannerRecord } from '@src/model/miao/bannerData.js';

interface Entry {
  name: string;
  rarity: number;
  faceImg?: string;
  records: BannerRecord[];
}
export type BannerCardData = {
  poster?: { src?: string; title?: string; version: string };
  title: string;
  source: string;
  through: string;
  page: string;
  total: number;
  single?: Entry;
  list: Entry[];
};

export default function BannerCard({ data: d }: { data: BannerCardData }) {
  const meta = '资料截至 ' + d.through + ' · ' + (d.single ? '含首期' : d.page);

  return (
    <Page
      title={d.title}
      kind={d.single ? 'return-log' : 'rerun'}
      tag='祈愿档案'
      meta={meta}
      footer={d.source}
      compact={!d.single}
      hero={d.single && <Face name={d.single.name} src={d.single.faceImg} star={d.single.rarity} />}
    >
      {d.poster && d.single && (
        <Section title={d.poster.title ?? '活动祈愿'} extra={d.poster.version + ' 版本 · 祈愿公告'}>
          <img src={d.poster.src} alt='祈愿公告' style={{ display: 'block', width: '100%', maxHeight: 370, objectFit: 'contain', borderRadius: 14 }} />
        </Section>
      )}
      <Section title={d.single ? '已收录的 UP 记录' : '档案内最近一次 UP'} extra={d.total + (d.single ? ' 期' : ' 项 · 按日期升序')}>
        <div className={d.single ? 'paper history' : 'paper'}>
          {d.single
            ? d.single.records.map(r => (
                <div key={r.start} className='line'>
                  <em>{r.version}</em>
                  <b>角色活动祈愿</b>
                  <span>{r.start}</span>
                </div>
              ))
            : d.list.map(c => (
                <div key={c.name} className='line'>
                  <Face name={c.name} src={c.faceImg} star={c.rarity} />
                  <div>
                    <strong>{c.name}</strong>
                    <small>收录 {c.records.length} 期</small>
                  </div>
                  <em>{c.records[0].version}</em>
                  <b>{c.records[0].start}</b>
                </div>
              ))}
        </div>
      </Section>
    </Page>
  );
}
