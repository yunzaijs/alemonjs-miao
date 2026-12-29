import React from 'react';
import { Page, Metrics, Section, Face, Gauge, Empty } from './CardKit';
import type { PullReport } from '@src/model/miao/pullReport';
export default function PullReportCard({ data: d }: { data: PullReport & { uid: string; notice?: string } }) {
  const versions = d.mode === 'version',
    all = d.mode === 'all',
    sr = d.game === 'sr';
  const accent = sr ? '#a1661e' : '#93673f';

  return (
    <Page game={d.game} title={d.title} tag={d.tag} uid={d.uid} kind='pulls' meta={d.notice} footer={d.foot}>
      <Metrics items={d.metrics} />
      <Section title={versions ? '版本回顾' : all ? '全部记录' : '四星获取排行'} extra={d.label}>
        {d.caption && <div style={{ fontWeight: 700, color: accent, fontSize: 22, padding: '0 4px 14px' }}>{d.caption}</div>}
        {!d.items.length ? (
          <Empty>暂无匹配记录</Empty>
        ) : (
          <div className='paper' style={{ padding: 14 }}>
            {d.items.map((r, i) => {
              const color = all ? ['#5273a4', '#8558a3', '#b87828'][r.amount - 3] : accent;

              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    marginBottom: i === d.items.length - 1 ? 0 : 9,
                    padding: versions ? '18px 15px' : '10px 14px',
                    background: '#ffffffbd',
                    borderLeft: '5px solid ' + color,
                    borderRadius: sr ? 1 : 9
                  }}
                >
                  {!versions && <Face name={r.title} src={r.art[0].faceImg} game={d.game} star={r.art[0].rankType} square={all} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ fontSize: 24, overflowWrap: 'anywhere' }}>{r.title}</b>
                    <div style={{ color: '#67696d', fontSize: 18, marginTop: 4 }}>
                      {r.desc}
                      {all ? ' · ' + r.art[0].itemType : ''}
                    </div>
                    {r.bar !== undefined && (
                      <div style={{ marginTop: 8 }}>
                        <Gauge value={r.bar} />
                      </div>
                    )}
                  </div>
                  {versions && (
                    <div style={{ display: 'flex', gap: 5 }}>
                      {r.art.map((x, j) => (
                        <Face key={j} name={x.name} src={x.faceImg} game={d.game} star={5} />
                      ))}
                    </div>
                  )}
                  <div style={{ textAlign: 'right', minWidth: 92 }}>
                    <b style={{ color, fontSize: 27 }}>
                      {r.amount} {d.unit}
                    </b>
                    {r.flag && <div style={{ fontSize: 17, marginTop: 4, color: '#666' }}>{r.flag}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </Page>
  );
}
