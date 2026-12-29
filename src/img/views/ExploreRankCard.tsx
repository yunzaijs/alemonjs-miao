import React from 'react';
import { Page, Section, Metrics } from './CardKit';
import { categories, type ExplorationBoard } from '@src/model/miao/exploreRank';
export default function ExploreRankCard({ data: d }: { data: ExplorationBoard }) {
  const name = categories[d.mode];

  return (
    <Page
      game='gs'
      kind='profiles'
      title={name + ' · 本群排名'}
      tag='探索记录'
      meta={d.mode === 'gsChest' ? '华丽、珍贵、精致、普通与奇馈宝箱合计' : '已达成的成就总数'}
      footer='仅统计主动提交的成绩 · 提交后公开成绩与 UID 末四位，可随时撤回'
    >
      <Metrics
        items={[
          ['参与人数', d.total],
          ['我的排名', d.mine ? '第 ' + d.mine.rank + ' 名' : '未提交'],
          ['我的' + name, d.mine?.label ?? '—']
        ]}
      />
      <Section title={name + '榜'} extra='同分并列'>
        <div className='paper' style={{ padding: 18 }}>
          {!d.rows.length && <div style={{ padding: 24, textAlign: 'center' }}>暂无成绩 · /原神{name}提交排名</div>}
          {d.rows.map((r, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 24,
                alignItems: 'center',
                padding: 18,
                fontSize: 24,
                borderBottom: '1px solid #ddd3c1',
                background: r.mine ? '#f1e1bf' : 'transparent'
              }}
            >
              <b style={{ color: '#906535', minWidth: 46 }}>{String(r.rank).padStart(2, '0')}</b>
              <span style={{ flex: 1 }}>
                UID ···· {r.suffix}
                {r.mine ? ' · 我' : ''}
              </span>
              <b style={{ fontSize: 30, color: '#825f3a' }}>{r.label}</b>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
