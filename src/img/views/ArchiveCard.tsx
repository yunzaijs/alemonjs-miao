import React from 'react';
import { Page, Section, Empty } from './CardKit';
import type { ArchiveData } from '@src/model/miao/archive';
export default function ArchiveCard({ data: d }: { data: ArchiveData }) {
  const rail = d.game === 'sr';
  const accent = rail ? '#9b6626' : '#926635',
    paper = rail ? '#f2f3f5' : '#f7f2e9';
  const progress = d.progress;

  return (
    <Page game={d.game} kind='archive' title={d.title} tag='喵喵资料库' meta={d.meta}>
      <Section title={d.header} extra={d.page + ' / ' + d.pages + ' 页'}>
        {progress !== undefined && (
          <div style={{ background: paper, borderRadius: 14, padding: 20, marginBottom: 15 }}>
            <div style={{ background: '#ded7c9', height: 12, borderRadius: 7, overflow: 'hidden' }}>
              <div style={{ width: progress * 100 + '%', height: '100%', background: '#c29b59' }} />
            </div>
            <div style={{ fontSize: 20, color: accent, marginTop: 12 }}>按个人标记统计 · 用 /原神成就标记 + 编号记录完成</div>
          </div>
        )}
        {d.monster ? (
          <div style={{ color: '#38445a' }}>
            <div style={{ display: 'flex', gap: 22, alignItems: 'center', background: paper, padding: 22, border: '5px double #decdb4', borderRadius: 16 }}>
              {d.rows[0].icon && <img width={172} src={d.rows[0].icon} style={{ background: '#eadfcf', borderRadius: 85 }} />}
              <div style={{ flex: 1 }}>
                {d.monster.fields.map(([name, value], i) => (
                  <div key={i} style={{ fontSize: 23, lineHeight: 1.52, marginBottom: 9 }}>
                    <b style={{ color: accent }}>{name}</b>
                    <div>{value}</div>
                  </div>
                ))}
              </div>
            </div>
            {!!d.monster.drops.length && (
              <>
                <h3 style={{ margin: '25px 0 15px', fontSize: 28 }}>掉落物品</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                  {d.monster.drops.map((x, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 20, background: paper, borderRadius: 12, padding: 10 }}>
                      {x.icon && <img width={57} src={x.icon} />}
                      <b>{x.name}</b>
                    </div>
                  ))}
                </div>
              </>
            )}
            {d.monster.story && <p style={{ fontSize: 22, lineHeight: 1.7, whiteSpace: 'pre-line' }}>{d.monster.story}</p>}
          </div>
        ) : d.body ? (
          <article
            style={{
              padding: 28,
              border: rail ? '2px dashed #c0c3c9' : '5px double #decdb4',
              background: paper,
              color: '#333d50',
              fontSize: 25,
              lineHeight: 1.75,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              borderRadius: rail ? 4 : 18
            }}
          >
            {d.rows[0].icon && (
              <img
                src={d.rows[0].icon}
                width={d.title === '敌人图鉴' ? 180 : 100}
                style={{ float: 'right', margin: '0 0 12px 16px', background: '#e4ded2', borderRadius: 14 }}
              />
            )}
            {d.body}
          </article>
        ) : !d.rows.length ? (
          <Empty>{d.hint}</Empty>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {d.rows.map(x => (
              <div
                key={x.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: 17,
                  background: paper,
                  borderLeft: '5px solid #c2a374',
                  borderRadius: rail ? 3 : 13
                }}
              >
                {x.icon && <img width={76} height={76} style={{ objectFit: 'contain' }} src={x.icon} />}
                <div style={{ flex: 1, overflowWrap: 'anywhere', color: '#303c54' }}>
                  <b style={{ fontSize: 26 }}>{x.name}</b>
                  <div style={{ fontSize: 21, lineHeight: 1.55, marginTop: 6, color: accent }}>{x.note}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </Page>
  );
}
