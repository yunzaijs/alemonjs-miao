import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import type { compareWeapons } from '@src/model/miao/weaponCompare.js';
type Data = Exclude<ReturnType<typeof compareWeapons>, string> & { uid: string; faceImg?: string };
export default function WeaponCompareCard({ data: d }: { data: Data }) {
  const row: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '2fr 1.25fr 1fr 1fr',
    alignItems: 'center',
    padding: '14px 0',
    textAlign: 'right',
    fontSize: 21,
    gap: 8
  };

  const difference = (value: number) => {
    if (!d.current) {
      return '—';
    }
    const delta = (value / d.current - 1) * 100;

    if (delta !== 0 && Math.abs(delta) < 0.05) {
      return delta > 0 ? '+<0.1%' : '−<0.1%';
    }

    return (delta > 0 ? '+' : '') + delta.toFixed(1) + '%';
  };

  return (
    <Page
      game='gs'
      kind='weapon-compare'
      title={d.name + ' · 武器对比'}
      tag={d.type + ' · 目标 Lv.' + d.level}
      uid={d.uid}
      hero={<Face name={d.name} src={d.faceImg} star={d.rarity} game='gs' />}
      footer='公开展示柜 · 单人期望伤害估算'
    >
      <Section title={d.title} extra={'技能 ' + d.index + ' / ' + d.skills}>
        <div
          style={{
            background: 'linear-gradient(110deg,#34445e,#516483)',
            borderRadius: 15,
            padding: '20px 25px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#fff',
            fontSize: 22
          }}
        >
          <span>当前装备 {d.weapon}</span>
          <b style={{ fontSize: 30, color: '#f5dca2' }}>{d.current}</b>
        </div>
      </Section>
      <Section title={'满级' + d.type + ' · ' + d.total + ' 把'} extra={d.page + ' / ' + d.pages + ' 页'}>
        <div style={{ border: '4px double #ded1bc', borderRadius: 15, background: '#f6f1e8', color: '#39475b', padding: '0 22px 18px' }}>
          <div style={{ ...row, color: '#866c46', fontSize: 18 }}>
            <span style={{ textAlign: 'left' }}>武器名称</span>
            <span>副属性</span>
            <span>精一估算</span>
            <span>精一变化</span>
          </div>
          {d.items.map(x => (
            <div key={x.name} style={{ ...row, borderTop: '1px solid #dbd4c6' }}>
              <div style={{ textAlign: 'left' }}>
                <b style={{ fontSize: 17, color: x.star === 5 ? '#aa722d' : '#736287' }}>{x.star}★ </b>
                {x.name}
                {x.current ? '  ◆' : ''}
                <div style={{ height: 5, marginTop: 8, background: '#e6ddd0' }}>
                  <div style={{ height: 5, width: (100 * x.one) / Math.max(1, d.top) + '%', background: '#c6a16b' }} />
                </div>
              </div>
              <span style={{ fontSize: 18, color: '#725c40' }}>{x.bonus}</span>
              <b>
                {x.one}
                {x.five !== undefined && x.one !== x.five && <div style={{ fontSize: 16, color: '#946224' }}>精五 {x.five}</div>}
              </b>
              <span style={{ color: x.one >= d.current ? '#287968' : '#a34c39' }}>{difference(x.one)}</span>
            </div>
          ))}
          <div style={{ fontSize: 17, lineHeight: 1.65, color: '#786345', marginTop: 10 }}>
            ◆ 当前同名武器 按精一排序，变化相对当前装备。
            <br />
            计入基础攻击、副属性和部分技能增伤。仅标出可计算且有变化的精五结果，未完整计入武器被动。
          </div>
        </div>
      </Section>
    </Page>
  );
}
