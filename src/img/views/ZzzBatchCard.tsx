import React from 'react';
import { Page, Section, Metrics } from './CardKit';
import type { BatchRows } from '@src/model/miao/zzzBatch';
type Data = { rows: BatchRows; uid: string; isPublic: boolean; force: boolean };
export default function ZzzBatchCard({ data: d }: { data: Data }) {
  const valid = d.rows.filter(x => !x.error).length;

  return (
    <Page
      game='zzz'
      kind='challenges'
      title={d.force ? '面板刷新' : '代理人对比'}
      tag={d.isPublic ? '公开展柜' : '个人记录'}
      meta={(d.isPublic ? 'Enka' : '米游社') + ' · UID ' + d.uid}
      footer={d.isPublic ? '公开装备属性为估算值 · 按展示名单查询' : '仅查询本人角色 · 选择下方代理人查看详情'}
    >
      <Metrics
        items={[
          [d.force ? '刷新成功' : '读取成功', valid],
          ['未完成', d.rows.length - valid],
          ['代理人', d.rows.length]
        ]}
      />
      <Section title='代理人面板' extra='六盘齐全时显示总分'>
        {d.rows.map((x, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              marginBottom: 10,
              background: '#2c2d2e',
              borderRadius: 14,
              padding: '18px 20px',
              color: '#fff',
              borderLeft: '6px solid ' + (x.error ? '#999' : '#ffe000')
            }}
          >
            {x.icon.startsWith('data:image/') ? (
              <img src={x.icon} style={{ width: 100, height: 100, borderRadius: 12, objectFit: 'contain', background: '#151516' }} />
            ) : (
              <b style={{ width: 100, textAlign: 'center', fontSize: 36, color: '#858589' }}>0{i + 1}</b>
            )}
            <div style={{ flex: 1, fontSize: 21 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 27 }}>{x.name}</b>
                <span style={{ color: '#ffe000' }}>{x.score}</span>
              </div>
              {x.error ? (
                <div style={{ color: '#f5b789' }}>{x.error}</div>
              ) : (
                <>
                  <div style={{ color: '#c8c9ce', margin: '6px 0' }}>
                    Lv.{x.level || '—'} · 影画 {x.rank || '—'} · {x.weapon}
                  </div>
                  <div>
                    攻击力 <b>{x.attack}</b> 暴击率 <b>{x.crit}</b>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </Section>
    </Page>
  );
}
