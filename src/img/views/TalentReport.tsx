import React from 'react';
import { Page, Section, Metrics, Face, Empty } from './CardKit';
import type { talentReport } from '@src/model/miao/talents';
export default function TalentReport({ data: d }: { data: ReturnType<typeof talentReport> & { day: string; own?: boolean; at?: string } }) {
  return (
    <Page
      game='gs'
      title={d.own ? '本人面板' : d.day + '天赋统计'}
      tag={d.own ? '本人授权' : '角色培养'}
      kind='materials'
      meta={d.total + ' 名角色 · ' + d.missing + ' 人资料不全 · ' + d.page + ' / ' + d.pages + ' 页'}
      footer={(d.at ? d.at + ' 北京时间 · ' : '') + '按接口返回的主动天赋等级合计排序，可能含命座加成。横线表示未获取。'}
    >
      <Metrics
        items={[
          ['1–6 级', d.distribution[0]],
          ['7–9 级', d.distribution[1]],
          ['10 级以上', d.distribution[2]]
        ]}
      />
      {!d.items.length ? (
        <Empty>未匹配到该日秘境对应的角色</Empty>
      ) : (
        <Section title='天赋等级' extra='普攻 · 战技 · 爆发'>
          <div className='paper' style={{ padding: '0 20px' }}>
            {d.items.map(a => (
              <div
                key={a.name}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '92px 1fr repeat(3,78px)',
                  gap: 10,
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid #dacaaf'
                }}
              >
                <Face game='gs' src={a.icon} name={a.name} star={a.rarity} mark={a.level} />
                <div>
                  <b>{a.name}</b>
                  <div style={{ fontSize: 18, color: '#826340' }}>
                    {d.own ? (typeof a.rank === 'number' ? a.rank + '命 · ' : '') + a.weapon : (a.book ?? '材料待补充')}
                  </div>
                </div>
                {a.levels.map((v, i) => (
                  <b key={i} style={{ textAlign: 'center', fontSize: 29, background: v && v >= 10 ? '#ead4a5' : '#fffcf6', borderRadius: 10, padding: 9 }}>
                    {v ?? '—'}
                  </b>
                ))}
              </div>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
