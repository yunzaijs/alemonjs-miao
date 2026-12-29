import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import type { simulateGear } from '@src/model/miao/gearChange.js';
type Data = Exclude<ReturnType<typeof simulateGear>, string> & { uid: string; faceImg?: string };
export default function GearChangeCard({ data: d }: { data: Data }) {
  const rail = d.game === 'sr';
  const box = {
    background: rail ? '#f2f2f2' : '#f6f1e8',
    border: rail ? '2px dashed #c7c8ca' : '4px double #e0d1b8',
    padding: '8px 20px',
    borderRadius: rail ? 4 : 16,
    color: '#39475b',
    fontSize: 20
  };
  const grid: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1.55fr 1fr 1fr 1fr',
    textAlign: 'right',
    gap: 9,
    padding: '13px 0',
    alignItems: 'center'
  };
  const header = (
    <div style={{ ...grid, fontSize: 17, color: '#806744' }}>
      <span style={{ textAlign: 'left' }}>项目</span>
      <span>当前</span>
      <span>换装后</span>
      <span>变化</span>
    </div>
  );
  const metric = (name: string, before: string, after: string, delta: string) => (
    <div key={name} style={{ ...grid, borderTop: '1px solid #d9d5ce' }}>
      <span style={{ textAlign: 'left' }}>{name}</span>
      <span>{before}</span>
      <b>{after}</b>
      <span style={{ color: delta.startsWith('-') ? '#ae4e46' : '#31745c' }}>{delta}</span>
    </div>
  );

  return (
    <Page
      game={d.game}
      kind='gear-change'
      title={d.name + ' · 换装模拟'}
      tag={'目标 Lv.' + d.level}
      uid={d.uid}
      hero={<Face name={d.name} src={d.faceImg} star={d.rarity} game={d.game} />}
      footer='仅作估算 · 不改写面板或实际装备'
    >
      <Section title='替换部位' extra={d.swaps.length + ' 项'}>
        <div style={box}>
          {d.swaps.map((s, i) => (
            <div
              key={s.slot}
              style={{ borderTop: i ? '1px solid #d9d5ce' : '', display: 'grid', gridTemplateColumns: '120px 1fr', padding: '14px 0', lineHeight: 1.5 }}
            >
              <div>
                <b>{s.slot}</b>
                <div style={{ fontSize: 18, color: '#866642' }}>{s.source}</div>
              </div>
              <div>
                <div style={{ color: '#69717d' }}>{s.before}</div>
                <b>→ {s.after}</b>
              </div>
            </div>
          ))}
        </div>
      </Section>
      {d.passive && <div style={{ ...box, marginTop: 12, padding: '16px 20px', fontWeight: 600 }}>{d.passive}</div>}
      <Section title='面板变化'>
        <div style={box}>
          {header}
          {d.metrics.map(m => metric(m.name, m.before, m.after, m.delta))}
          {metric(rail ? '遗器评分' : '圣遗物评分', d.score[0].toFixed(1), d.score[1].toFixed(1), (d.score[1] - d.score[0]).toFixed(1))}
        </div>
      </Section>
      {d.hits.length > 0 && (
        <Section title='技能期望伤害' extra='静态面板'>
          <div style={box}>
            {header}
            {d.hits.map(h => metric(h.name, String(h.before), String(h.after), String(h.after - h.before)))}
          </div>
        </Section>
      )}
      <div style={{ fontSize: 18, lineHeight: 1.6, color: '#6a6770', marginTop: 16 }}>
        基于公开主副词条估算，套装与被动增益未完整重算。{!d.hits.length ? '当前技能倍率或面板数据不足，仅展示属性变化。' : ''}
      </div>
    </Page>
  );
}
