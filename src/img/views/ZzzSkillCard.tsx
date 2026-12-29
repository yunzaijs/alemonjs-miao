import React from 'react';
import { Page, Section } from './CardKit';
import type { skillPage } from '@src/model/miao/zzzSkill';
export default function ZzzSkillCard({
  data: d
}: {
  data: ReturnType<typeof skillPage> & { version: string; icon: string; middle?: string; illustration?: string };
}) {
  return (
    <Page
      game='zzz'
      kind='challenges'
      title={d.name + ' · ' + d.section}
      tag={d.page + ' / ' + d.pages}
      meta={'Nanoka · ' + d.version.split('+')[0] + (d.cinema ? ' · 影画效果' : d.enhanced ? ' · 潜能激发' : ' · 基础形态')}
      hero={
        d.icon.startsWith('data:image/') ? (
          <img src={d.icon} style={{ width: 96, height: 96, objectFit: 'contain', borderRadius: 14, background: '#ffdc00', marginRight: 16 }} />
        ) : undefined
      }
      footer={d.cinema ? '意象影画 · 资料仅供参考' : '技能等级可指定 · 未计入个人装备及队伍加成'}
    >
      <Section title={d.cinema ? '意象影画' : d.section} extra={d.cinema ? (d.page === 1 ? '01 — 03' : '04 — 06') : d.level}>
        {d.middle && <img src={d.middle} style={{ display: 'block', width: '100%', maxHeight: 230, objectFit: 'contain', margin: '0 auto 10px' }} />}
        {d.illustration && (
          <img
            src={d.illustration}
            style={{ display: 'block', width: d.cinema ? '100%' : 54, maxHeight: d.cinema ? 230 : 54, objectFit: 'contain', margin: '0 auto 10px' }}
          />
        )}
        {!d.items.length && <p>该形态暂无对应资料</p>}
        {d.items.map((x, i) => (
          <div key={i} style={{ background: '#2c2d2e', borderRadius: 16, marginBottom: 15, padding: '20px 24px', border: '2px solid #454647' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 27, fontWeight: 900, color: '#ffe100' }}>
              <i style={{ display: 'block', width: 9, height: 25, background: '#ffe100', transform: 'skewX(-12deg)' }} />
              {x.title}
            </div>
            {!!x.body && <div style={{ fontSize: 22, lineHeight: 1.65, color: '#f3f3f3', whiteSpace: 'pre-line', marginTop: 12 }}>{x.body}</div>}
            {!!x.rates.length && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 7, marginTop: 15 }}>
                {x.rates.map((r, j) => (
                  <div
                    key={j}
                    style={{
                      fontSize: 19,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: '#171818',
                      color: '#cfcfcf',
                      padding: '10px 12px',
                      borderRadius: 8,
                      gap: 8
                    }}
                  >
                    <span>{r.label}</span>
                    <b style={{ color: '#ffe100', flexShrink: 0 }}>{r.value}</b>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </Section>
    </Page>
  );
}
