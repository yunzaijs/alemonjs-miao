import React from 'react';
import { Page, Section, Gauge, Face, Empty } from './CardKit.js';
import type { equipmentUsageArt } from '@src/model/miao/equipmentUsageArt.js';

type Data = Awaited<ReturnType<typeof equipmentUsageArt>> & { setsFirst?: boolean };
export default function EquipmentUsageCard({ data: d }: { data: Data }) {
  const blocks = [
    { title: '武器使用率', items: d.weapons },
    { title: '圣遗物套装使用率', items: d.sets }
  ];

  if (d.setsFirst) {
    blocks.reverse();
  }

  return (
    <Page
      kind='equipment-usage'
      title={d.name + ' · 配装统计'}
      tag='角色图鉴'
      hero={<Face name={d.name} src={d.faceImg} star={d.star} />}
      meta={[d.version, d.update].filter(Boolean).join(' · ')}
      footer='Lelaer 社区样本 · 使用率仅供参考'
    >
      {blocks.map(({ title, items }) => (
        <Section key={title} title={title} extra={'角色样本 ' + d.count.toLocaleString('zh-CN')}>
          {items.length ? (
            <div style={{ background: '#f5efe6', border: '2px solid #dfd3bd', borderRadius: 15, padding: '4px 22px' }}>
              {items.map((item, i) => (
                <div
                  key={item.name}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '36px 74px 1fr 88px',
                    gap: 12,
                    alignItems: 'center',
                    padding: '14px 0',
                    borderTop: i ? '1px solid #e6dac8' : ''
                  }}
                >
                  <b style={{ fontSize: 22, color: i < 3 ? '#a47741' : '#87878d' }}>{String(i + 1).padStart(2, '0')}</b>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.icons.length ? (
                      item.icons.map((src, n) => (
                        <img key={n} src={src} style={{ width: item.icons.length > 1 ? 43 : 60, height: 60, objectFit: 'contain', marginLeft: n ? -10 : 0 }} />
                      ))
                    ) : (
                      <span style={{ fontSize: 32, color: '#bd9e6f' }}>✦</span>
                    )}
                  </div>
                  <div>
                    <b style={{ fontSize: item.name.length > 17 ? 18 : 21, color: '#414d64' }}>{item.name}</b>
                    <div style={{ marginTop: 8 }}>
                      <Gauge value={item.rate} />
                    </div>
                  </div>
                  <b style={{ textAlign: 'right', color: '#825f3c', fontSize: 24 }}>{item.rate}%</b>
                </div>
              ))}
            </div>
          ) : (
            <Empty>暂无该项样本</Empty>
          )}
        </Section>
      ))}
    </Page>
  );
}
