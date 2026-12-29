import React from 'react';
import { Page, Section, Metrics } from './CardKit';
import { type poolPage, waitText } from '@src/model/miao/zzzPools';
export default function ZzzPools({ data: d }: { data: ReturnType<typeof poolPage> }) {
  return (
    <Page
      game='zzz'
      kind='challenges'
      title={d.ranking ? d.query + '复刻排行' : d.stats ? '复刻统计' : '调频档案'}
      tag={'收录至 ' + d.version}
      meta={'国际服 · 绝区零 Wiki · ' + d.checked}
      footer={d.ranking ? '截至 ' + d.today + ' · 按结束日计算自然日差 · A 级含默认名单，不含未列名自选' : '自选频段按候选分别计入 · 复刻次数不含首次登场'}
    >
      <Metrics
        items={
          d.ranking
            ? [
                ['收录', d.total],
                ['已结束', d.ended],
                ['档案开放期', d.active]
              ]
            : [
                [d.stats ? '已复刻' : '收录条目', d.total],
                ['代理人', d.agents],
                ['音擎', d.total - d.agents]
              ]
        }
      />
      <Section title={d.ranking ? '距最近结束' : d.query || (d.stats ? '复刻次数' : '限定频段')} extra={d.page + ' / ' + d.pages + ' 页'}>
        <div style={{ background: '#101111', border: '3px solid #444', borderRadius: 20, padding: 14 }}>
          {!d.total && <div style={{ padding: 24, fontSize: 24 }}>未收录匹配条目，请检查全名或去掉半期筛选。</div>}
          {d.rows.map((r, i) => (
            <div
              key={i}
              style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#303133', padding: '14px 18px', borderRadius: 12, marginTop: i ? 8 : 0 }}
            >
              <div
                style={{
                  background: r.kind === '代理人' ? '#ffe100' : '#ced8eb',
                  color: '#111',
                  borderRadius: 8,
                  padding: 10,
                  fontSize: 22,
                  fontWeight: 900,
                  textAlign: 'center'
                }}
              >
                {d.ranking ? '#' + ((d.page - 1) * 7 + i + 1) : r.version}
                {!d.ranking && r.phase}
                <br />
                {r.grade} · {r.kind}
              </div>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 27, color: 'white' }}>{r.name}</strong>
                <div style={{ color: '#c3c6ca', fontSize: 19, marginTop: 6 }}>
                  {d.ranking ? r.version + r.phase + '  /  ' + r.title : d.stats ? '最近收录 · ' + r.title : r.title + '  /  ' + r.lower}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: 21, color: '#ddd' }}>
                <b style={{ fontSize: 24, color: '#ffe100' }}>{d.ranking ? waitText(r) : r.count === 1 ? '首发' : '复刻 ' + (r.count - 1) + ' 次'}</b>
                <br />
                {d.ranking ? (r.end || '日期待补') + ' 结束' : r.start || '日期待补'}
                {!d.ranking && !d.stats && r.end ? ' 至 ' + r.end.slice(5) : ''}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
