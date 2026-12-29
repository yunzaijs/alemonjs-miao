import React from 'react';
import { Page, Section } from './CardKit.js';
import type { TheaterStage } from '@src/model/miao/theaterStage.js';
export default function TheaterStageCard({ data: d }: { data: TheaterStage }) {
  return (
    <Page
      title='幻想真境剧诗'
      tag='舞台资料'
      kind='theater-stage'
      meta={d.month.slice(0, 4) + ' 年 ' + Number(d.month.slice(4)) + ' 月'}
      footer='Nanoka · 当期最高难度敌人预览'
    >
      <div
        style={{
          padding: 24,
          borderRadius: '14px 56px 14px 14px',
          background: 'radial-gradient(ellipse at top left,#744673,transparent 65%),linear-gradient(145deg,#352045,#21203d)',
          color: '#fbf0df'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #c3a78177', paddingBottom: 17 }}>
          <b style={{ fontSize: 29, color: '#ffedc3' }}>✦ 首领舞台</b>
          <span style={{ fontSize: 19, color: '#eed6a4' }}>最高难度 · 档位 {d.difficulty}</span>
        </div>
        {d.rows
          .filter(r => !r.challenge)
          .map(r => (
            <div
              key={r.act}
              style={{
                display: 'grid',
                gridTemplateColumns: '100px 1fr 74px',
                alignItems: 'center',
                gap: 16,
                padding: '23px 0',
                borderBottom: '1px solid #ffffff23',
                fontSize: 23,
                lineHeight: 1.6
              }}
            >
              <b style={{ fontSize: 21, color: '#eecf94' }}>{r.title}</b>
              <b style={{ color: '#fffaf1' }}>{r.enemies.join('、')}</b>
              <span style={{ fontSize: 20, textAlign: 'right' }}>Lv.{r.level}</span>
            </div>
          ))}
      </div>
      {d.rows.some(r => r.challenge) && (
        <Section title='圣牌挑战' extra='特殊舞台'>
          {d.rows
            .filter(r => r.challenge)
            .map(r => (
              <div
                key={r.act}
                style={{
                  border: '4px double #ddcdb5',
                  borderRadius: 15,
                  background: '#f6f1e8',
                  marginTop: 12,
                  padding: '18px 22px',
                  color: '#39475b',
                  fontSize: 22,
                  lineHeight: 1.65
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#896640', paddingBottom: 6 }}>
                  <b>
                    {r.title} · 第 {r.act} 幕
                  </b>
                  <b>Lv.{r.level}</b>
                </div>
                {r.enemies.join('、')}
              </div>
            ))}
        </Section>
      )}
    </Page>
  );
}
