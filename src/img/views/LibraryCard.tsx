import React from 'react';
import { Page, Section, Face, Empty } from './CardKit.js';
import type { LibraryData } from '@src/model/miao/library.js';

export default function LibraryCard({ data: d, faces = [] }: { data: LibraryData; faces?: (string | undefined)[] }) {
  const attrs = d.game === 'sr' ? ['生命值', '攻击力', '防御力', '速度'] : ['生命值', '攻击力', '防御力'];

  return (
    <Page
      game={d.game}
      title={d.mode}
      tag={d.mode === '角色筛选' && d.game === 'gs' ? (/沙|杯|头|冠|帽/.test(d.term) ? '默认权重 · 含并列' : '能力按技能文本推断') : '喵喵资料库'}
      meta={d.term || '全部角色'}
      kind='library'
    >
      <Section title={d.compare ? '角色基础属性' : '查询结果 · ' + d.total + ' 位'} extra={d.compare ? '不含装备加成' : d.page + ' / ' + d.pages + ' 页'}>
        {!d.items.length ? (
          <Empty>{d.hint}</Empty>
        ) : (
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: d.compare ? '1fr 1fr' : '1fr', overflowWrap: 'anywhere' }}>
            {d.items.map(({ role: c, detail }, index) => (
              <div
                key={c.name}
                style={{
                  display: 'flex',
                  flexDirection: d.compare ? 'column' : 'row',
                  gap: 16,
                  padding: 18,
                  alignItems: 'center',
                  background: d.game === 'sr' ? '#edf0f5' : '#f6f0e7',
                  borderRadius: 12,
                  color: '#303c54',
                  borderLeft: '5px solid ' + (c.star === 5 ? '#d3a358' : '#9e88bf')
                }}
              >
                <Face src={faces[index]} game={d.game} name={c.name} star={c.star} />
                <div style={{ width: '100%', minWidth: 0, fontSize: 21, lineHeight: 1.6 }}>
                  <b style={{ fontSize: 27 }}>{c.name}</b>
                  <span style={{ marginLeft: 12, color: '#885728' }}>{c.star}★</span>
                  <div style={{ color: '#536581' }}>{c.tags.filter(Boolean).join(' · ')}</div>
                  {d.compare && (
                    <div style={{ margin: '14px 0' }}>
                      {attrs.map((label, i) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #bbc3cf', padding: '9px 0' }}>
                          {label}
                          <b>{c.stats[i]}</b>
                        </div>
                      ))}
                      <b>培养材料</b>
                    </div>
                  )}
                  <div>{detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </Page>
  );
}
