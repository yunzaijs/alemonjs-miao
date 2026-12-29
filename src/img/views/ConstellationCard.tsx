import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import type { normalizeRoles } from '@src/model/miao/lelaerApi.js';

interface Props {
  title: string;
  list: (ReturnType<typeof normalizeRoles>[number] & { faceImg?: string })[];
  index: number;
  label: string;
  version: string;
  update: string;
}
export default function ConstellationCard({ data: d }: { data: Props }) {
  const columns: React.CSSProperties = { display: 'grid', gridTemplateColumns: '205px repeat(7,1fr)', alignItems: 'center', textAlign: 'center' };

  return (
    <Page
      kind='constellations'
      title={d.title}
      tag='社区统计 · 角色练度'
      meta={[d.version, d.update].filter(Boolean).join(' · ')}
      footer='Lelaer 社区样本 · 百分比经四舍五入'
    >
      <Section title={d.index < 0 ? '按平均命座排序' : '恰好 ' + d.index + ' 命的样本占比'} extra={d.label}>
        <div style={{ background: '#f5efe6', borderRadius: 16, border: '2px solid #e3d8c4', overflow: 'hidden' }}>
          <div style={{ ...columns, background: '#424e65', color: '#fff8ea', padding: '14px 4px', fontSize: 18 }}>
            <b style={{ color: '#fff8ea' }}>角色 / 样本数</b>
            {Array.from({ length: 7 }, (_, n) => (
              <b key={n} style={{ color: n === d.index ? '#ffdb86' : '#fff8ea' }}>
                {n} 命
              </b>
            ))}
          </div>
          {d.list.map((r, i) => (
            <div key={r.name} style={{ ...columns, background: i % 2 ? '#fffcf7' : 'transparent', padding: '10px 4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', textAlign: 'left', gap: 9, paddingLeft: 8 }}>
                <Face name={r.name} src={r.faceImg} star={r.star} />
                <div>
                  <b style={{ fontSize: r.name.length > 5 ? 16 : 20, color: '#36435b' }}>{r.name}</b>
                  <div style={{ fontSize: 16, color: '#886744' }}>{r.count.toLocaleString('zh-CN')}</div>
                </div>
              </div>
              {r.rates.map((v, n) => {
                const focus = d.index === n || (d.index < 0 && v === Math.max(...r.rates));

                return (
                  <div
                    key={n}
                    style={{
                      fontSize: 18,
                      fontWeight: focus ? 800 : 500,
                      padding: '11px 0',
                      color: focus ? '#fff' : '#434e62',
                      borderRadius: 8,
                      background: focus ? '#8c6438' : 'rgba(196,157,93,' + v / 180 + ')'
                    }}
                  >
                    {v}
                    <span style={{ fontSize: 13 }}>%</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
