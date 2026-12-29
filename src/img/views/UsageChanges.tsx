import React from 'react';
import { Page, Section, Face } from './CardKit.js';
type Data = {
  subject?: string;
  version: string;
  caption: string;
  update: string;
  list: { name: string; faceImg?: string; star: number; rate: number; previous: number; delta: number }[];
};
export default function UsageChanges({ data: d }: { data: Data }) {
  const grid = {
    display: 'grid',
    gridTemplateColumns: '1fr 116px 116px 146px',
    alignItems: 'center',
    textAlign: 'right' as const,
    fontSize: 21,
    padding: '8px 16px'
  };

  return (
    <Page kind='usage-change' title={(d.subject ?? '深渊') + '使用率变化'} tag='社区样本' meta={d.version + ' · ' + d.caption} footer={d.update} compact>
      <Section title='两期对比' extra='按变化幅度排序'>
        <div className='paper'>
          <div style={{ ...grid, color: '#7f694b', background: '#ece4d6' }}>
            <span style={{ textAlign: 'left' }}>角色</span>
            <span>上期</span>
            <span>本期</span>
            <span>变化 / 百分点</span>
          </div>
          {d.list.map(r => (
            <div key={r.name} style={{ ...grid, borderBottom: '1px solid #e5dbcc' }}>
              <span style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left' }}>
                <div style={{ '--d': '52px' } as React.CSSProperties}>
                  <Face name={r.name} src={r.faceImg} star={r.star} square />
                </div>
                <b>{r.name}</b>
              </span>
              <span style={{ color: '#797368' }}>{r.previous.toFixed(1)}%</span>
              <b>{r.rate.toFixed(1)}%</b>
              <b style={{ color: r.delta > 0 ? '#367d66' : r.delta < 0 ? '#b55744' : '#777' }}>
                {r.delta > 0 ? '+' : ''}
                {r.delta.toFixed(1)}
              </b>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
