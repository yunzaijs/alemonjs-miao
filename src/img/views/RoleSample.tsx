import React from 'react';
import { Page, Section, Face } from './CardKit';
import type { getRoleSamples } from '@src/model/miao/lelaerApi';
type Data = { name: string; star?: number; face?: string; rows: Awaited<ReturnType<typeof getRoleSamples>> };
const count = (n?: number) => (n === undefined ? '—' : n.toLocaleString('zh-CN'));
const pct = (n?: number) => (n === undefined ? '—' : n > 0 && n < 0.01 ? '<0.01%' : Number(n.toFixed(2)) + '%');

export default function RoleSample({ data: d }: { data: Data }) {
  return (
    <Page
      title={d.name + ' · 社区统计'}
      kind='role-sample'
      tag='公开样本'
      meta='原神 · 角色使用情况'
      hero={<Face name={d.name} src={d.face} star={d.star} />}
      footer='提瓦特小助手 · 非官方样本，仅供参考'
    >
      {d.rows.map(({ sample: s, label }) => {
        const delta = s?.use_rate !== undefined && s.previous !== undefined ? Math.round((s.use_rate - s.previous) * 100) / 100 : undefined;

        return (
          <Section key={label} title={label} extra={[s?.difficulty, s?.version].filter(Boolean).join(' · ')}>
            {s ? (
              <div className='paper' style={{ padding: '19px 22px', color: '#404a5a' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <b style={{ fontSize: 21 }}>使用率</b>
                    <div style={{ color: '#946734', fontSize: 47, fontWeight: 800 }}>{pct(s.use_rate)}</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 19, lineHeight: 1.65 }}>
                    <div>上期 {pct(s.previous)}</div>
                    <b style={{ color: delta === undefined || delta === 0 ? '#7b7166' : delta > 0 ? '#25715d' : '#ae4843' }}>
                      {delta === undefined ? '暂无两期对比' : (delta > 0 ? '+' : '') + delta.toFixed(1) + ' 个百分点'}
                    </b>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', padding: '15px 0', background: '#ffffffb5', borderRadius: 9 }}>
                  {[
                    ['出场率', pct(s.appearance), '出场 ' + count(s.appearances)],
                    ['持有率', pct(s.own_rate), '持有 ' + count(s.owned)],
                    ['登场平均命座', s.collection === undefined ? '—' : s.collection.toFixed(1) + ' 命', '仅限登场角色']
                  ].map(([k, v, sub], i) => (
                    <div key={k} style={{ textAlign: 'center', borderLeft: i ? '1px solid #dacdb9' : 'none', fontSize: 19 }}>
                      {k}
                      <div style={{ fontSize: 30, fontWeight: 700, margin: '5px 0' }}>{v}</div>
                      <span style={{ color: '#837562', fontSize: 17 }}>{sub}</span>
                    </div>
                  ))}
                </div>
                {s.distribution && (
                  <div style={{ marginTop: 18 }}>
                    <b style={{ fontSize: 19 }}>登场命座分布</b>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', gap: 6, marginTop: 10 }}>
                      {s.distribution.map((n, i) => (
                        <div key={i} style={{ fontSize: 17 }}>
                          <b style={{ color: '#87633d' }}>{pct(n)}</b>
                          <div style={{ height: 55, display: 'flex', alignItems: 'end', justifyContent: 'center', borderBottom: '1px solid #dfd2bf' }}>
                            <div
                              style={{
                                width: 26,
                                height: n ? Math.max(2, n * 0.55) : 0,
                                borderRadius: '4px 4px 0 0',
                                background: 'linear-gradient(#c49a62,#e5c997)'
                              }}
                            />
                          </div>
                          <div style={{ marginTop: 5 }}>{i} 命</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ color: '#786b5b', fontSize: 17, marginTop: 15, display: 'flex', justifyContent: 'space-between' }}>
                  <span>{s.update}</span>
                  <b>有效样本 {count(s.sample)}</b>
                </div>
              </div>
            ) : (
              <div className='paper' style={{ padding: 24, fontSize: 21 }}>
                暂无该角色的有效样本
              </div>
            )}
          </Section>
        );
      })}
      <Section title='统计口径'>
        <div className='paper' style={{ padding: '15px 22px', fontSize: 19, lineHeight: 1.7, color: '#574d40' }}>
          使用率和持有率采用来源公布值。出场率按出场数除以有效样本数计算。两项挑战独立统计，平均命座只计登场角色。缺失值以「—」表示。
        </div>
      </Section>
    </Page>
  );
}
